import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Clock, Copy, FileText, Mic, MicOff, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { detectInitialLang, I18N, type Lang } from './i18n';
import { applyVoicePunctuation, buildWordDocHtml, computeTextStats, formatElapsed } from './utils/transcript';

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const DEMO_LINES_TR = [
  '[00:02] Merhaba arkadaşlar, haftalık proje değerlendirme toplantısına başlıyoruz.',
  '[00:08] Birinci gündem maddesi: yeni müşteri teklif şablonları ve PDF teslim süreci tamamlandı.',
  '[00:15] İkinci madde: ay sonu bütçe raporları her cuma saat 16:00 öncesinde paylaşılacak.',
  '[00:22] Üçüncü madde: tüm belgeler cihaz içinde işleniyor, yabancı sunuculara tek bayt gitmiyor.',
];

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [speechLang, setSpeechLang] = useState<'tr-TR' | 'en-US'>('tr-TR');
  const [docTitle, setDocTitle] = useState('Haftalık Toplantı & Ders Notu');
  const [text, setText] = useState('');
  const [interim, setInterim] = useState('');
  const [listening, setListening] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const demoTimerRef = useRef<number | null>(null);

  const t = I18N[lang];
  const stats = useMemo(() => computeTextStats(text), [text]);

  useEffect(() => {
    if (!listening) return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [listening]);

  const handleLang = (next: Lang) => {
    setLang(next);
    setSpeechLang(next === 'tr' ? 'tr-TR' : 'en-US');
    try { localStorage.setItem('dervis-dikte-lang', next); } catch {}
    const u = new URL(window.location.href);
    u.searchParams.set('lang', next);
    window.history.replaceState({}, '', u.toString());
  };

  const stopAll = () => {
    if (recRef.current) {
      try { recRef.current.stop(); } catch {}
      recRef.current = null;
    }
    if (demoTimerRef.current) {
      window.clearInterval(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    setListening(false);
    setInterim('');
  };

  const toggleMic = () => {
    if (listening) {
      stopAll();
      return;
    }
    setNotice(null);
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setNotice(t.noSpeechApi);
      return;
    }
    const rec = new Ctor();
    rec.lang = speechLang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (ev) => {
      let fin = '';
      let inter = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const res = ev.results[i];
        if (res.isFinal) fin += res[0].transcript + ' ';
        else inter += res[0].transcript;
      }
      if (fin.trim()) {
        const cleaned = applyVoicePunctuation(fin);
        setText((prev) => (prev ? `${prev}\n${cleaned}` : cleaned));
      }
      setInterim(inter);
    };
    rec.onerror = () => stopAll();
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const runLiveDemo = () => {
    stopAll();
    setNotice(null);
    setText('');
    setElapsed(0);
    setListening(true);
    let idx = 0;
    const step = () => {
      if (idx >= DEMO_LINES_TR.length) {
        stopAll();
        return;
      }
      const line = DEMO_LINES_TR[idx];
      idx += 1;
      setInterim(line.slice(0, 32) + '...');
      window.setTimeout(() => {
        setText((prev) => (prev ? `${prev}\n${line}` : line));
        setInterim('');
      }, 220);
    };
    step();
    demoTimerRef.current = window.setInterval(step, 700);
  };

  const addTimestamp = () => {
    const stamp = `[${formatElapsed(elapsed)}] `;
    setText((prev) => (prev ? `${prev}\n${stamp}` : stamp));
  };

  const handleCopy = async () => {
    try { await navigator.clipboard?.writeText(text); } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const flashToast = () => {
    setToast(t.savedToast);
    setTimeout(() => setToast(null), 2400);
  };

  const exportTxt = () => {
    triggerDownload(new Blob([`${docTitle}\n${'='.repeat(docTitle.length)}\n\n${text}`], { type: 'text/plain;charset=utf-8' }), 'dervis-dikte-not.txt');
    flashToast();
  };

  const exportDoc = () => {
    const html = buildWordDocHtml(docTitle, text);
    triggerDownload(new Blob([html], { type: 'application/msword;charset=utf-8' }), 'dervis-dikte-not.doc');
    flashToast();
  };

  const exportMd = () => {
    triggerDownload(new Blob([`# ${docTitle}\n\n${text}\n`], { type: 'text/markdown;charset=utf-8' }), 'dervis-dikte-not.md');
    flashToast();
  };

  return (
    <div className="studio-grid-bg flex h-screen flex-col overflow-hidden">
      <header className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#09090b]/85 px-4 py-2 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/15 text-violet-300">
            <Mic className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-zinc-100">{t.brand}</div>
            <div className="font-mono text-[10px] text-zinc-400">{t.tagline}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {toast && (
            <span data-testid="toast-saved" className="flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              <Check className="h-3 w-3" /> {toast}
            </span>
          )}
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> {t.privacy}
          </span>
          <div className="flex rounded-lg border border-white/10 bg-[#111216] p-0.5 font-mono text-[10px]">
            {(['tr', 'en'] as const).map((l) => (
              <button key={l} type="button" onClick={() => handleLang(l)} className={`rounded-md px-2 py-0.5 font-bold uppercase ${lang === l ? 'bg-violet-500 text-white' : 'text-zinc-400'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto grid min-h-0 w-full max-w-[980px] flex-1 grid-cols-[1fr_285px] gap-3 p-3">
        {/* Left Editor */}
        <section className="flex min-h-0 flex-col rounded-2xl border border-white/10 bg-[#111216] p-3">
          {/* Status bar + waveform indicator */}
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                  listening
                    ? 'border-rose-400/50 bg-rose-500/20 text-rose-300'
                    : 'border-violet-400/35 bg-violet-500/15 text-violet-300'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${listening ? 'animate-pulse bg-rose-400' : 'bg-violet-400'}`} />
                {listening ? t.listening : t.ready}
              </span>
              <span className="font-mono text-xs font-bold text-zinc-300">{formatElapsed(elapsed)}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="btn-timestamp"
                onClick={addTimestamp}
                className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:border-amber-400/50"
              >
                <Clock className="h-3.5 w-3.5" /> {t.stampBtn}
              </button>
              <button
                type="button"
                data-testid="btn-copy"
                onClick={handleCopy}
                className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1 text-[11px] font-bold text-zinc-200 hover:border-violet-400/50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? t.copied : t.copyBtn}
              </button>
              <button
                type="button"
                onClick={() => { setText(''); setInterim(''); setElapsed(0); }}
                className="rounded-lg border border-white/10 bg-[#09090b] p-1.5 text-zinc-400 hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <input
            type="text"
            data-testid="input-doc-title"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            placeholder={t.titlePlaceholder}
            className="mb-2 rounded-xl border border-white/10 bg-[#09090b] px-3 py-2 text-sm font-bold text-zinc-100 outline-none focus:border-violet-400"
          />

          <textarea
            data-testid="textarea-transcript"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.bodyPlaceholder}
            className="min-h-0 flex-1 resize-none rounded-xl border border-white/10 bg-[#09090b] p-3.5 text-sm leading-relaxed text-zinc-100 outline-none focus:border-violet-400"
          />

          {interim && (
            <div className="mt-2 rounded-lg border border-violet-500/35 bg-violet-500/12 px-3 py-1.5 font-mono text-xs text-violet-200">
              {interim}
            </div>
          )}
          {notice && (
            <div className="mt-2 rounded-lg border border-amber-500/35 bg-amber-500/12 px-3 py-1.5 text-xs text-amber-200">
              {notice}
            </div>
          )}

          <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-zinc-400">
            <div className="flex gap-4">
              <span data-testid="stat-words">{stats.words} {t.words}</span>
              <span>{stats.chars} {t.chars}</span>
              <span>~{stats.readMin} {t.readMin}</span>
            </div>
            <span className="text-emerald-400">0 Byte Sunucu</span>
          </div>
        </section>

        {/* Right Controls */}
        <aside className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111216] p-3">
          <div className="space-y-3">
            <button
              type="button"
              data-testid="btn-toggle-mic"
              onClick={toggleMic}
              className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold transition ${
                listening
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                  : 'bg-violet-500 text-white shadow-lg shadow-violet-500/25 hover:bg-violet-400'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {listening ? t.stopMic : t.startMic}
            </button>

            <button
              type="button"
              data-testid="btn-demo-dictation"
              onClick={runLiveDemo}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 py-2.5 text-xs font-extrabold text-amber-300 hover:bg-amber-500/25"
            >
              <Sparkles className="h-4 w-4" /> {t.demoBtn}
            </button>

            <div className="border-t border-white/10 pt-2.5">
              <div className="mb-1.5 font-mono text-[10px] font-bold tracking-wider text-zinc-400">{t.speechLang}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  ['tr-TR', 'Türkçe'],
                  ['en-US', 'English'],
                ] as ['tr-TR' | 'en-US', string][]).map(([code, lbl]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSpeechLang(code)}
                    className={`rounded-lg border py-1.5 text-xs font-bold ${
                      speechLang === code ? 'border-violet-400 bg-violet-500/20 text-violet-200' : 'border-white/10 bg-[#09090b] text-zinc-400'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#09090b] p-2.5">
              <div className="mb-1.5 font-mono text-[10px] font-bold tracking-wider text-zinc-400">{t.commandsTitle}</div>
              <div className="space-y-1 font-mono text-[11px] text-zinc-300">
                {t.cmds.map((c) => (
                  <div key={c}>{c}</div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 border-t border-white/10 pt-3">
            <div className="font-mono text-[10px] font-bold tracking-wider text-zinc-400">{t.exportTitle}</div>
            <button
              type="button"
              data-testid="btn-export-doc"
              disabled={!text.trim()}
              onClick={exportDoc}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 text-xs font-extrabold text-zinc-950 hover:bg-amber-300 disabled:opacity-40"
            >
              <FileText className="h-4 w-4" /> {t.btnDoc}
            </button>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="btn-export-txt"
                disabled={!text.trim()}
                onClick={exportTxt}
                className="rounded-lg border border-white/10 bg-[#09090b] py-1.5 text-xs font-bold text-zinc-200 hover:border-violet-400/50 disabled:opacity-40"
              >
                {t.btnTxt}
              </button>
              <button
                type="button"
                data-testid="btn-export-md"
                disabled={!text.trim()}
                onClick={exportMd}
                className="rounded-lg border border-white/10 bg-[#09090b] py-1.5 text-xs font-bold text-zinc-200 hover:border-violet-400/50 disabled:opacity-40"
              >
                {t.btnMd}
              </button>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
