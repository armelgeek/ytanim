export const LANGS = ['en', 'fr', 'es'] as const;
export type Lang = (typeof LANGS)[number];

/** A translatable string: plain string (same in every language) or per-language map. */
export type Txt = string | Partial<Record<Lang, string>>;

export const tx = (t: Txt | undefined, lang: Lang): string => {
  if (t === undefined) return '';
  if (typeof t === 'string') return t;
  return t[lang] ?? t.en ?? Object.values(t)[0] ?? '';
};

const CURRENCY: Record<Lang, {code: string; locale: string}> = {
  en: {code: 'USD', locale: 'en-US'},
  fr: {code: 'EUR', locale: 'fr-FR'},
  es: {code: 'EUR', locale: 'es-ES'},
};

export type ValueFormat = 'money' | 'number' | 'percent' | 'months' | 'raw';

export const formatValue = (v: number, lang: Lang, fmt: ValueFormat = 'money', signed = false): string => {
  const {code, locale} = CURRENCY[lang];
  const n = Math.round(v);
  let s: string;
  switch (fmt) {
    case 'money':
      s = new Intl.NumberFormat(locale, {style: 'currency', currency: code, maximumFractionDigits: 0}).format(Math.abs(n));
      break;
    case 'percent':
      s = `${Math.abs(n)}%`;
      break;
    case 'raw':
      s = String(Math.abs(n));
      break;
    default:
      s = new Intl.NumberFormat(locale).format(Math.abs(n));
  }
  // narrow no-break spaces render as tofu in some fonts -> use regular no-break space
  s = s.replace(/ /g, ' ');
  if (n < 0) return `-${s}`;
  if (signed && n > 0) return `+${s}`;
  return s;
};
