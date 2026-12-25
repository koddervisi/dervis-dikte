export type Lang = 'tr' | 'en';

export function detectInitialLang(): Lang {
  const q = new URLSearchParams(window.location.search).get('lang');
  if (q === 'en' || q === 'tr') return q;
  try {
    const s = localStorage.getItem('dervis-dikte-lang');
    if (s === 'en' || s === 'tr') return s;
  } catch {}
  return 'tr';
}

export const I18N = {
  tr: {
    brand: 'Derviş Dikte',
    tagline: 'Mikrofonla Konuş · Anında Türkçe Yazıya Dök',
    privacy: '0 BYTE SUNUCU',
    startMic: 'Mikrofonu Başlat',
    stopMic: 'Dinlemeyi Durdur',
    demoBtn: 'Canlı Örnek Dikte',
    stampBtn: 'Zaman Damgası',
    copyBtn: 'Kopyala',
    copied: 'Kopyalandı',
    clearBtn: 'Temizle',
    speechLang: 'KONUŞMA DİLİ',
    commandsTitle: 'SESLİ NOKTALAMA KOMUTLARI',
    cmds: ['"nokta" → .', '"virgül" → ,', '"soru işareti" → ?', '"yeni satır" → ↵'],
    exportTitle: 'BELGE OLARAK İNDİR',
    btnTxt: 'Temiz TXT',
    btnDoc: 'Word (.doc)',
    btnMd: 'Markdown',
    titlePlaceholder: 'Belge başlığı (örn. Haftalık Toplantı Notu)',
    bodyPlaceholder: 'Mikrofona dokunup doğalca konuşun veya tek tıkla Canlı Örnek Dikteyi başlatın...',
    words: 'Kelime',
    chars: 'Karakter',
    readMin: 'dk okuma',
    listening: 'DİNLENİYOR · KONUŞUN',
    ready: 'HAZIR · %100 CİHAZDA',
    savedToast: 'Belge indirildi · 0 byte sunucu',
    noSpeechApi: 'Bu tarayıcıda canlı mikrofon API sınırlı — Canlı Örnek Dikte veya Chrome/Edge kullanın.',
  },
  en: {
    brand: 'Dervis Dictate',
    tagline: 'Speak Naturally · Instant Browser Speech-to-Text',
    privacy: '0 BYTE SERVER',
    startMic: 'Start Microphone',
    stopMic: 'Stop Listening',
    demoBtn: 'Live Demo Dictation',
    stampBtn: 'Timestamp',
    copyBtn: 'Copy',
    copied: 'Copied',
    clearBtn: 'Clear',
    speechLang: 'SPEECH LANGUAGE',
    commandsTitle: 'VOICE PUNCTUATION',
    cmds: ['"period" → .', '"comma" → ,', '"question mark" → ?', '"new line" → ↵'],
    exportTitle: 'EXPORT DOCUMENT',
    btnTxt: 'Clean TXT',
    btnDoc: 'Word (.doc)',
    btnMd: 'Markdown',
    titlePlaceholder: 'Document title (e.g. Weekly Meeting Notes)',
    bodyPlaceholder: 'Tap the microphone and speak naturally, or launch Live Demo Dictation...',
    words: 'Words',
    chars: 'Chars',
    readMin: 'min read',
    listening: 'LISTENING · SPEAK NOW',
    ready: 'READY · 100% LOCAL',
    savedToast: 'Downloaded · 0 byte server',
    noSpeechApi: 'Web Speech API unavailable here — try Chrome/Edge or click Live Demo Dictation.',
  },
} as const;
