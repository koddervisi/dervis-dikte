export function applyVoicePunctuation(raw: string): string {
  return raw
    .replace(/\b(yeni satır|yeni paragraf|new line)\b/gi, '\n')
    .replace(/\s+\b(nokta|period)\b/gi, '.')
    .replace(/\s+\b(virgül|comma)\b/gi, ',')
    .replace(/\s+\b(soru işareti|question mark)\b/gi, '?')
    .replace(/\s+\b(ünlem|exclamation mark)\b/gi, '!')
    .replace(/ +([.,?!])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function formatElapsed(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function computeTextStats(text: string): { words: number; chars: number; readMin: number } {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const chars = text.length;
  const readMin = words === 0 ? 0 : Math.max(1, Math.ceil(words / 180));
  return { words, chars, readMin };
}

export function buildWordDocHtml(title: string, body: string): string {
  const escaped = body
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .split('\n')
    .map((line) => `<p style="margin:0 0 8pt 0;font-family:Calibri,Arial,sans-serif;font-size:11.5pt;line-height:1.5;">${line || '&nbsp;'}</p>`)
    .join('');
  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><title>${title}</title></head>
<body>
<h1 style="font-family:Calibri,Arial,sans-serif;font-size:16pt;color:#1e1b4b;margin-bottom:12pt;">${title}</h1>
${escaped}
</body></html>`;
}
