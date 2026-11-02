import type {BgName} from '../components/Backgrounds';
import type {Face, PoseName} from '../components/poses';
import type {IconName} from '../components/props/Icons';
import type {Look, LookName} from '../components/Stickman';
import type {Txt, ValueFormat} from '../lib/i18n';
import type {MusicName, SfxName} from '../lib/sfx';

/**
 * "Compare" = the viral split-screen format: 2–4 characters live the SAME timeline
 * (days / months / hours / years) and make different choices. Counters, props and
 * sound effects are animated automatically from the numbers you give.
 */

export type PropType =
  | 'stack' // pile of banknotes, height ∝ value
  | 'bucket' // metal bucket (pairs with `pipes` = income streams)
  | 'jar' // savings jar, fill ∝ value
  | 'tree' // money tree in a pot, growth ∝ value
  | 'cups' // pile of coffee cups, count ∝ value
  | 'ball' // ball & chain (debt), radius ∝ value, breaks at 0
  | 'coins' // pile of coins
  | 'none';

export type PropDef = {
  type: PropType;
  /** small caption under the prop ("SAVINGS", "INVEST") */
  tag?: Txt;
  tagColor?: string;
  /** value that maps to a "full" prop. Default: max value of that prop type over the whole video (fair comparison). */
  max?: number;
  /** counter format; 'hidden' = no counter */
  format?: ValueFormat | 'hidden';
  /** counter color (default: green, red when <= 0 or for debts) */
  color?: string;
};

export type PipeDef = {label: Txt; color?: string; /** step index where this pipe appears (default 0) */ from?: number};

export type SlotDef = {
  /** lane / column title, e.g. "90% of people" — use {accent} to color part: "{90%} of people" */
  label: Txt;
  accent?: string;
  /** lane background (rows layout) */
  tint?: string;
  look?: LookName | Look;
  main: PropDef;
  side?: PropDef;
  pipes?: PipeDef[];
  /** debt semantics: counter in red, decreasing = good news */
  negative?: boolean;
  /** value shown before the first step (default 0, or the first step's value when `negative`) */
  startFrom?: number;
};

export type SlotState = {
  value?: number; // main prop value (persists)
  side?: number; // side prop value (persists)
  pose?: PoseName; // persists
  face?: Face; // persists
  say?: Txt; // speech bubble (this step only)
  spend?: IconName[]; // icons flying away from the money (this step)
  cut?: number[]; // pipe indexes cut by scissors (this step)
  tag?: Txt; // replace the main tag (persists)
  sideTag?: Txt; // replace the side tag (persists)
  dim?: boolean; // darken the lane (persists)
  free?: boolean; // ball & chain breaks
  rain?: boolean; // bills raining around the prop
  hold?: IconName | null; // object in the hand (persists, null = drop it)
};

export type Step = {
  /** header label: "MONTH 3", "9:45 AM", "YEAR 10" */
  label: Txt;
  labelColor?: string;
  /** seconds (default script.stepDur) */
  dur?: number;
  slots: (SlotState | null | undefined)[];
  /** slammed event word ("LAYOFF", "CRASH") */
  banner?: Txt;
  bannerColor?: string;
  shake?: boolean;
  sfx?: SfxName[];
};

export type CompareScript = {
  layout: 'rows' | 'columns';
  bg?: BgName;
  music?: import('../lib/sfx').MusicName;
  /** opening hook (first ~1.5 s) — the most important part for retention */
  hook: {words: {text: Txt; color?: string; small?: boolean}[]; dur?: number};
  /** persistent small title above the step label (after the hook) */
  title?: Txt;
  stepDur?: number;
  format?: ValueFormat;
  slots: SlotDef[];
  steps: Step[];
  outro: {lines: {text: Txt; color?: string}[]; cta?: Txt; ctaSub?: Txt; dur?: number};
  /** small print shown during the video (hypotheses, sources) */
  disclaimer?: Txt;
};

export type {MusicName};
