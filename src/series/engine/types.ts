import type {Face, Pose, PoseName} from '../../components/poses';
import type {IconName} from '../../components/props/Icons';
import type {Txt} from '../../lib/i18n';
import type {SfxName} from '../../lib/sfx';
import type {PostMeta} from '../../episodes/types';
import type {ActionType} from '../Actor';
import type {SetName} from '../Sets';

// =====================================================================================
// "MÊME SALAIRE" series engine — an episode is DATA. Everything is timed in BEATS (112 BPM = 0.536 s)
// so the cuts, gags and money hits land on the music grid: rhythm by construction.
// =====================================================================================

export type Who = 'jo' | 'sam' | 'max';
export type Actorish = Who | 'guest';

/** Pose names of the library + series poses that keep the face visible (profile characters). */
export type PoseRef =
  | PoseName
  | 'fist' // joy: back arm up, front fist forward
  | 'handUp' // "me!" / sheepish
  | 'armsWide'
  | 'kneel'
  | 'beg'
  | 'floor' // sitting on the floor, defeated
  | 'spend' // reaching for an item at head height
  | 'spendLow' // reaching for an item at chest height
  | 'calc' // looking at a calculator
  | 'pointUp'
  | 'pointLow'
  | 'pointHigh'
  | Pose;

export type Hold = 'phone' | 'calc' | null;

/** One thing that happens on a beat (relative to the scene start). */
export type Beat = {
  at: number;
  who: Actorish;
  say?: Txt;
  /** bubble length in beats (default 2.5) */
  len?: number;
  pose?: PoseRef;
  face?: Face;
  act?: ActionType;
  actLen?: number;
  amount?: number;
  /** wallet delta (+salary, -rent…) with a flying amount */
  money?: number;
  /** where the money flies (default: up from the chest for +, to the guest for -) */
  moneyTo?: 'guest' | 'away';
  hold?: Hold;
  calc?: string;
  facing?: 1 | -1;
  /** walk to this x (1 beat) */
  x?: number;
  /** slide in from off-screen (peek) */
  enter?: 'left' | 'right';
  sfx?: SfxName;
  /** comedic "dun dun DUNNN" + camera shake on this beat */
  sting?: boolean;
  /** force the speech bubble to open to the right (1) or to the left (-1) */
  side?: 1 | -1;
  /** turn the scene calendar to this day on this beat (scenes with `day`) */
  day?: number;
};

export type Item = {at: number; icon: IconName; label: Txt; price: number; day?: number; side?: 1 | -1; jar?: number};
/** `account: true` = separate account (emergency fund…): spending from it does NOT touch the wallet. */
export type Jar = {label: Txt; budget: number; start: number; color: string; account?: boolean};
/** money put in a jar; `external` = saved over time from income (does not leave the current wallet) */
export type Transfer = {at: number; jar: number; amount: number; day?: number; external?: boolean};
export type Stamp = {at: number; text: Txt; color?: string; until?: number; x?: number; y?: number; size?: number; rot?: number; fill?: boolean; shake?: boolean; stop?: boolean};
export type Caption = {at: number; len: number; text: Txt; hl?: string};
export type Card = {at: number; who: Who; text: Txt; result: Txt; good: boolean};
export type Segment = {at: number; pct: number; label: Txt; amount: number; color: string; caption: Txt};
/** a big object standing in the scene (bike, scooter…), on the ground by default; from/until in beats */
export type Prop = {
  icon: IconName;
  x: number;
  y?: number;
  scale?: number;
  rot?: number;
  from?: number;
  until?: number;
  flip?: boolean;
  /** drawn in front of the characters (a bike they stand behind) */
  front?: boolean;
  /** price tag above the object */
  tag?: {label: Txt; price: number; color?: string};
};

export type Scene = {
  beats: number;
  /** room/roomNight = the flat (trio), stage = colored motion-design stage, or a real location set */
  set: 'room' | 'roomNight' | 'stage' | SetName;
  /** darken a location set (late evening) */
  night?: boolean;
  cast: Who[];
  /** stage color (default cast[0]); `split` adds a second color on the left (duo) */
  color?: Who;
  split?: Who;
  pattern?: 'rays' | 'grid' | 'rings';
  /** starting pose per character */
  poses?: Partial<Record<Who, PoseRef>>;
  faces?: Partial<Record<Who, Face>>;
  /** grey secondary character (landlord, seller, boss…) */
  guest?: {in: number; out?: number};
  /** big label (room scenes: "LE 1ER DU MOIS") */
  label?: Txt;
  labelColor?: string;
  /** hide the label from this beat (e.g. before a notification that sits at the same height) */
  labelUntil?: number;
  /** title on top (lessons) */
  title?: Txt;
  subtitle?: Txt;
  /** wallets visible from this beat (default 0). false = no wallet */
  wallets?: number | false;
  /** calendar (solo): first day shown; items (and transfers) carry the next days */
  day?: number;
  /** calendar header (default DAY/JOUR/DÍA), e.g. MONTH/MOIS/MES */
  dayLabel?: Txt;
  endDay?: {at: number; n: number};
  events?: Beat[];
  /** purchases of cast[0] (or the item's jar) */
  items?: Item[];
  itemStyle?: 'spree' | 'leak' | 'quick';
  jars?: Jar[];
  transfers?: Transfer[];
  stamps?: Stamp[];
  captions?: Caption[];
  /** diary pages (a character narrates), shown at the bottom like captions */
  diary?: {at: number; len: number; text: Txt; who: Who}[];
  cards?: Card[];
  ring?: {segments: Segment[]; total: number};
  notif?: {at: number; len: number; app: Txt; title: Txt; body: Txt};
  reveal?: {at: number; label: Txt; value: number; suffix: Txt};
  receipt?: {at: number; title: Txt};
  question?: {at: number; who: Who};
  /** freeze frame + "to be continued" */
  freeze?: {at: number; stamp: Txt};
  /** objects standing in the scene, drawn behind the characters */
  props?: Prop[];
  /** music style override */
  music?: MusicStyle;
};

export type MusicStyle = 'tension' | 'jingle' | 'bouncy' | 'villain' | 'party' | 'sneaky' | 'lofi' | 'warm' | 'outro' | 'none';

export type SeriesSpec = {
  id: string;
  n: number;
  title: Txt;
  bpm?: number;
  /** balances when the story starts */
  start: Record<Who, number>;
  /** final balances: the QA refuses the episode if the story doesn't add up to these */
  expect: Record<Who, number>;
  hook: {
    label: Txt;
    line?: Txt;
    question: Txt;
    /** VHS rewind label; omit for a hard cut (cold open that just continues) */
    rewind?: Txt;
    /** where the opening happens (default: the flat at night) */
    set?: 'room' | 'roomNight' | 'stage' | SetName;
    night?: boolean;
    /** who is in the opening (default: the three of them) */
    cast?: Who[];
    /** hook length in beats (default 8 ≈ 4.3 s: room to read the question) */
    beats?: number;
    /** 'cold' = no wallets/tags, just the situation */
    style?: 'wallets' | 'tags' | 'cold';
    poses?: Partial<Record<Who, PoseRef>>;
    faces?: Partial<Record<Who, Face>>;
    /** show a red cost tag over each head instead of the wallets (e.g. the real cost of the same bill) */
    tags?: Record<Who, {label: Txt; amount: number}>;
    props?: Prop[];
  };
  scenes: Scene[];
  /** next episode title (freeze + CTA) */
  next: Txt;
  /** final question (default "Which one are you?") and the comment prompt */
  cta?: {question?: Txt; prompt?: Txt};
  disclaimer: Txt;
  post: PostMeta;
};
