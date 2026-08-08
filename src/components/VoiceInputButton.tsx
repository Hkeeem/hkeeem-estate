import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Loader2, Sparkles, Volume2 } from 'lucide-react';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  lang?: string; // e.g., 'ar-SA' or 'en-US'
  mode?: 'append' | 'replace';
  label?: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
  title?: string;
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  onTranscript,
  lang = 'ar-SA',
  mode = 'append',
  label,
  size = 'sm',
  className = '',
  title = 'الإملاء الصوتي'
}) => {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSupported(false);
    }
  }, []);

  const startListening = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('عذراً، متصفحك الحالي لا يدعم التعرف على الصوت (Web Speech API). يرجى استخدام متصفح Google Chrome أو Edge.');
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = lang;

      recognition.onstart = () => {
        setIsListening(true);
        setInterimText('');
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let currentInterim = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        if (currentInterim) {
          setInterimText(currentInterim);
        }

        if (finalTranscript) {
          onTranscript(finalTranscript);
          setInterimText('');
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        setInterimText('');
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimText('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore stop error
      }
    }
    setIsListening(false);
    setInterimText('');
  };

  const toggleListening = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!isSupported) {
    return (
      <button
        type="button"
        disabled
        title="التعرف الصوتي غير مدعوم في هذا المتصفح"
        className={`opacity-40 cursor-not-allowed p-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-400 text-xs ${className}`}
      >
        <MicOff className="w-3.5 h-3.5" />
      </button>
    );
  }

  const iconSizes = {
    xs: 'w-3 h-3',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4'
  };

  return (
    <div className="relative inline-flex items-center gap-1">
      <button
        type="button"
        onClick={toggleListening}
        title={isListening ? 'إيقاف التسجيل الصوتي' : title}
        className={`relative transition-all cursor-pointer flex items-center gap-1.5 font-bold rounded-xl ${
          isListening
            ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/30 px-2.5 py-1 text-xs'
            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 border border-amber-500/30 px-2 py-1 text-xs'
        } ${className}`}
      >
        {isListening ? (
          <>
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
            <Mic className={`${iconSizes[size]} stroke-[2.5] text-white`} />
            <span className="text-[11px] font-black">جاري الاستماع...</span>
          </>
        ) : (
          <>
            <Mic className={`${iconSizes[size]} text-amber-500`} />
            {label && <span className="text-[11px]">{label}</span>}
          </>
        )}
      </button>

      {/* Interim Speech Preview Bubble */}
      {isListening && interimText && (
        <div className="absolute right-0 top-full mt-1.5 z-30 p-2 rounded-xl bg-slate-900/95 text-amber-300 text-[11px] font-medium border border-amber-500/40 shadow-xl whitespace-nowrap animate-fade-in flex items-center gap-1.5">
          <Volume2 className="w-3 h-3 text-amber-400 animate-bounce" />
          <span>"{interimText}"</span>
        </div>
      )}
    </div>
  );
};
