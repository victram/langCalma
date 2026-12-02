// Voz en inglés 100% local: usa las voces instaladas en Windows (SAPI / voces
// naturales) a través de la Web Speech API de Chromium. No necesita internet.

let voices: SpeechSynthesisVoice[] = [];
const listeners = new Set<() => void>();

function refresh() {
  if (typeof speechSynthesis === 'undefined') return;
  voices = speechSynthesis.getVoices();
  listeners.forEach((l) => l());
}

if (typeof speechSynthesis !== 'undefined') {
  refresh();
  speechSynthesis.addEventListener('voiceschanged', refresh);
}

/** Voces en inglés disponibles, solo las locales (no las de red). */
export function englishVoices(): SpeechSynthesisVoice[] {
  return voices.filter((v) => v.lang.toLowerCase().startsWith('en') && v.localService !== false);
}

export function onVoicesChanged(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function hasSpeech() {
  return typeof speechSynthesis !== 'undefined' && englishVoices().length > 0;
}

let preferredURI: string | undefined;
let baseRate = 0.9;

export function configureSpeech(opts: { voiceURI?: string; rate?: number }) {
  preferredURI = opts.voiceURI;
  if (opts.rate) baseRate = opts.rate;
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const en = englishVoices();
  return (
    en.find((v) => v.voiceURI === preferredURI) ??
    en.find((v) => /en-US/i.test(v.lang) && /natural|aria|jenny|guy/i.test(v.name)) ??
    en.find((v) => /en-US/i.test(v.lang)) ??
    en[0]
  );
}

/** Dice un texto en inglés. `slow` lo reproduce más despacio para practicar. */
export function speak(text: string, opts: { slow?: boolean; rate?: number } = {}): Promise<void> {
  return new Promise((resolve) => {
    if (typeof speechSynthesis === 'undefined') return resolve();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = v?.lang ?? 'en-US';
    u.rate = opts.rate ?? (opts.slow ? Math.max(0.5, baseRate - 0.3) : baseRate);
    u.onend = () => resolve();
    u.onerror = () => resolve();
    speechSynthesis.speak(u);
  });
}

/** Deletrea letra a letra (para el abecedario y deletrear nombres). */
export function spell(word: string) {
  const letters = word.replace(/\s+/g, '').toUpperCase().split('').join(', ');
  return speak(letters, { slow: true });
}

export function stopSpeaking() {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}
