// Voice-driven timeline. An episode is a list of spoken lines; the timeline (and therefore every visual beat) is
// laid out from the real duration of each line, read from src/uistory/voice/<episode>.json once the cloned voice
// has been generated (scripts/uivoice.mjs). Before that, durations are ESTIMATED from the text (free iteration).
import {FPS} from './theme';

export type StoryLine = {
  id: string;
  /** spoken French text. `|` = cut point: the line is generated in ONE request (natural intonation) but
   *  `cut` seconds of silence are inserted there on our timeline. */
  say: string;
  /** silence after the line (s), default 0.25 */
  gap?: number;
  /** silence inserted at each `|` (s): one number for all cuts, or one per cut. Default 0.35. */
  cut?: number | number[];
  /** silence before the line (s) */
  lead?: number;
};

/** a spoken word: times in seconds inside the mp3, `p` = index of the `|` part it belongs to */
export type VoiceWord = {w: string; s: number; e: number; p: number};
/** One generated clip (written by scripts/uivoice.mjs). Times are seconds inside the mp3. */
export type VoiceClipData = {text: string; file: string; t0: number; t1: number; words: VoiceWord[]; cuts: number[]; chars?: number};

/** Text actually sent to the TTS for a line (the `|` cut markers removed). */
export const spokenText = (say: string) =>
  say
    .split('|')
    .map((s) => s.trim())
    .join(' ');

/**
 * Split text into caption words with their character range [a, b). Punctuation-only tokens are glued to a
 * neighbour with a no-break space: « to the next word; » ? ! : ; … to the previous one.
 */
export const tokenize = (text: string) => {
  const raw: {w: string; a: number; b: number}[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) raw.push({w: m[0], a: m.index, b: m.index + m[0].length});
  const out: {w: string; a: number; b: number}[] = [];
  let carry: {w: string; a: number} | null = null;
  for (const tok of raw) {
    const word = /[\p{L}\p{N}]/u.test(tok.w);
    if (!word && /^[«“(]+$/.test(tok.w)) {
      carry = {w: tok.w, a: tok.a};
      continue;
    }
    if (!word && out.length) {
      const last = out[out.length - 1];
      last.w = `${last.w} ${tok.w}`;
      last.b = tok.b;
      continue;
    }
    out.push(carry ? {w: `${carry.w} ${tok.w}`, a: carry.a, b: tok.b} : {...tok});
    carry = null;
  }
  return out;
};
export type VoiceData = {voice?: string; model?: string; lines: Record<string, VoiceClipData>};

export type TWord = {w: string; s: number; e: number; line: string; part: number};
export type Seg = {file: string; from: number; to: number; at: number};
export type TLine = {id: string; start: number; end: number; words: TWord[]; segs: Seg[]; estimated: boolean};

/** Speaking pace used before the voice exists (characters per second, measured on the cloned voice). */
export const CPS = 14.5;

const PUNCT = /[,.;:!?…]/g;
export const estimateDur = (text: string) => {
  const clean = text.replace(/[«»"“”]/g, '').trim();
  return clean.length / CPS + (clean.match(PUNCT)?.length ?? 0) * 0.12;
};

/** lower-case, no accents, letters/digits only — for word lookups. */
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');

export class Timeline {
  constructor(
    public lines: TLine[],
    public dur: number,
  ) {}

  get frames() {
    return Math.ceil(this.dur * FPS);
  }
  get estimated() {
    return this.lines.some((l) => l.estimated);
  }
  get words() {
    return this.lines.flatMap((l) => l.words);
  }
  line(id: string) {
    const l = this.lines.find((x) => x.id === id);
    if (!l) throw new Error(`unknown line ${id}`);
    return l;
  }
  start(id: string) {
    return this.line(id).start;
  }
  end(id: string) {
    return this.line(id).end;
  }
  private findWord(id: string, needle: string, nth: number) {
    const n = norm(needle);
    const hits = this.line(id).words.filter((w) => {
      const x = norm(w.w);
      return x === n || (n.length >= 4 && x.includes(n));
    });
    const w = hits[nth];
    if (!w) throw new Error(`word "${needle}" (#${nth}) not found in line ${id}`);
    return w;
  }
  /** time (s) the word starts being spoken */
  word(id: string, needle: string, nth = 0) {
    return this.findWord(id, needle, nth).s;
  }
  wordEnd(id: string, needle: string, nth = 0) {
    return this.findWord(id, needle, nth).e;
  }
  /** is the narrator speaking at time t (for music ducking) */
  speaking(t: number) {
    return this.lines.some((l) => t >= l.start && t <= l.end);
  }
}

export const buildTimeline = (lines: StoryLine[], voice: VoiceData, opts: {start?: number; tail?: number} = {}) => {
  let t = opts.start ?? 0.15;
  const out: TLine[] = [];
  for (const L of lines) {
    t += L.lead ?? 0;
    const parts = L.say.split('|').map((s) => s.trim());
    const gapAt = (k: number) => (Array.isArray(L.cut) ? L.cut[k] ?? 0.35 : L.cut ?? 0.35);
    const clip = voice.lines[L.id];
    const words: TWord[] = [];
    const segs: Seg[] = [];
    let cursor = t;
    if (clip && clip.text === L.say && clip.cuts.length === parts.length - 1) {
      const bounds = [clip.t0, ...clip.cuts, clip.t1];
      for (let k = 0; k < parts.length; k++) {
        const a = bounds[k];
        const b = bounds[k + 1];
        segs.push({file: clip.file, from: a, to: b, at: cursor});
        for (const w of clip.words) {
          if (w.p === k) words.push({w: w.w, s: cursor + Math.max(0, w.s - a), e: cursor + (Math.min(w.e, b) - a), line: L.id, part: k});
        }
        cursor += b - a + (k < parts.length - 1 ? gapAt(k) : 0);
      }
      out.push({id: L.id, start: t, end: cursor, words, segs, estimated: false});
    } else {
      parts.forEach((p, k) => {
        const ws = tokenize(p).map((x) => x.w);
        const dur = estimateDur(p);
        const total = ws.reduce((n, w) => n + w.length + 1, 0);
        let c = cursor;
        for (const w of ws) {
          const d = (dur * (w.length + 1)) / total;
          words.push({w, s: c, e: c + d * 0.9, line: L.id, part: k});
          c += d;
        }
        cursor += dur + (k < parts.length - 1 ? gapAt(k) : 0);
      });
      out.push({id: L.id, start: t, end: cursor, words, segs, estimated: true});
    }
    t = cursor + (L.gap ?? 0.25);
  }
  return new Timeline(out, t + (opts.tail ?? 0));
};

// ------------------------------------------------------------------ captions
export type CapGroup = {words: TWord[]; from: number; to: number};

/** Split the narration into short caption groups (max 3 words / ~17 characters, break on punctuation). */
export const captionGroups = (tl: Timeline): CapGroup[] => {
  const groups: CapGroup[] = [];
  let cur: TWord[] = [];
  const flush = () => {
    if (cur.length) groups.push({words: cur, from: cur[0].s, to: cur[cur.length - 1].e});
    cur = [];
  };
  for (const w of tl.words) {
    const prev = cur[cur.length - 1];
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0);
    if (prev && (prev.line !== w.line || prev.part !== w.part || /[.,;:!?…»]$/.test(prev.w) || cur.length >= 3 || len + w.w.length > 17 || w.s - prev.e > 0.35)) flush();
    cur.push(w);
  }
  flush();
  // each group stays until the next one starts (or 0.6 s after its last word)
  for (let i = 0; i < groups.length; i++) {
    const next = groups[i + 1];
    groups[i].from -= 0.05;
    groups[i].to = Math.min(next ? next.from - 0.07 : Infinity, groups[i].to + 0.6);
  }
  return groups;
};

/** caption text cleaning: no trailing . or , (TikTok style); keep ? ! … and quotes. */
export const capText = (w: string) =>
  w
    .replace(/[.,;:]+$/g, '')
    .replace(/[\s ]+$/g, '')
    .replace(/^\.+/, '');
