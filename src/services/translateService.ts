const TRANSLATION_LS_KEY = 'esther_tailor_ta_cache_v1';

const memCache = new Map<string, string>();
let cacheHydrated = false;

function hydrateCache(): void {
  if (cacheHydrated || typeof window === 'undefined') return;
  cacheHydrated = true;
  try {
    const raw = window.localStorage.getItem(TRANSLATION_LS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, string>;
    if (parsed && typeof parsed === 'object') {
      Object.entries(parsed).forEach(([k, v]) => {
        if (typeof v === 'string' && v.trim()) {
          memCache.set(k, v);
        }
      });
    }
  } catch {
    // Ignore localStorage parse errors
  }
}

function persistCache(): void {
  if (typeof window === 'undefined') return;
  try {
    const entries = Array.from(memCache.entries()).slice(-300);
    window.localStorage.setItem(
      TRANSLATION_LS_KEY,
      JSON.stringify(Object.fromEntries(entries))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function hasTamilChars(text: string | undefined): boolean {
  if (!text) return false;
  return /[\u0B80-\u0BFF]/.test(text);
}

export function needsAutoTamil(
  englishText: string | undefined,
  tamilText: string | undefined
): boolean {
  const en = (englishText ?? '').trim();
  if (!en) return false;
  if (/^[\d\s₹$.,:%+\-–—/·•|]+$/.test(en)) return false;
  const ta = (tamilText ?? '').trim();
  if (!ta) return true;
  if (ta === en && !hasTamilChars(ta)) return true;
  return false;
}

export async function translateTextsToTamil(texts: string[]): Promise<string[]> {
  hydrateCache();
  const normalized = texts.map((t) => (t ?? '').trim());
  const output: string[] = normalized.map((t) => {
    if (!t) return '';
    if (/^[\d\s₹$.,:%+\-–—/·•|]+$/.test(t)) return t;
    return memCache.get(t) ?? '';
  });

  const missingIndices: number[] = [];
  const missingTexts: string[] = [];
  normalized.forEach((text, idx) => {
    if (text && !output[idx]) {
      const existingBatchIdx = missingTexts.indexOf(text);
      if (existingBatchIdx === -1) {
        missingTexts.push(text);
      }
      missingIndices.push(idx);
    }
  });

  if (missingTexts.length === 0) {
    return output.map((val, idx) => val || normalized[idx]);
  }

  // Send in chunks of 35 to stay well within route limit (40)
  for (let start = 0; start < missingTexts.length; start += 35) {
    const chunk = missingTexts.slice(start, start + 35);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts: chunk }),
      });
      if (res.ok) {
        const data = (await res.json()) as { translations?: unknown };
        const translatedChunk = Array.isArray(data.translations)
          ? data.translations
          : [];
        chunk.forEach((sourceText, i) => {
          const translated =
            typeof translatedChunk[i] === 'string' && translatedChunk[i].trim()
              ? translatedChunk[i].trim()
              : sourceText;
          memCache.set(sourceText, translated);
        });
      }
    } catch {
      // Non-fatal fallback
    }
  }

  persistCache();

  missingIndices.forEach((idx) => {
    const sourceText = normalized[idx];
    output[idx] = memCache.get(sourceText) || sourceText;
  });

  return output.map((val, idx) => val || normalized[idx]);
}

export async function translateSingleToTamil(text: string): Promise<string> {
  const clean = text.trim();
  if (!clean) return '';
  const [translated] = await translateTextsToTamil([clean]);
  return translated || clean;
}
