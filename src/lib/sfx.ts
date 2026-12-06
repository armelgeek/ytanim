// Names of the procedurally generated sound effects (scripts/gen_audio.py -> public/sfx/*.wav)
export const SFX_NAMES = [
  'coin', // small "ting ting" — money in
  'cash', // cash register — big money in
  'whoosh', // movement / transition
  'swipe', // short fast whoosh — item flying away
  'pop', // element appears
  'snip', // scissors cut
  'impact', // heavy hit
  'tick', // clock tick / label change
  'fail', // sad descending tones
  'drain', // money out
  'riser', // tension build-up (1.6 s) — place it to END on a reveal
  'ding', // success chord
  'bubble', // speech bubble
  'type', // keyboard typing
  'boom', // cinematic braam for the punchline
  'heartbeat', // tension
  'notif', // phone notification
  'rain', // 12 s rain ambience (loop it)
  'boing', // cartoon jump
  'rewind', // VHS tape rewind
  'scratch', // record scratch (gag stop)
  'calc', // calculator beeps
  'knock', // door knock x2
  'trombone', // sad trombone 'wah wah wah waaah'
  // « IMAGINE… » series (phone + awkward comedy)
  'buzz', // phone vibrating
  'sent', // message sent "fwip"
  'crickets', // awkward silence (1.9 s)
  'gulp', // cartoon swallow
  'crack', // glass cracking
  'stamp', // rubber stamp
  'beep', // heart monitor beep
] as const;

export type SfxName = (typeof SFX_NAMES)[number];

export const MUSIC = ['tension', 'uplift', 'night', 'piano_sad', 'piano_hope', 'comedy'] as const;
export type MusicName = (typeof MUSIC)[number];

/** Default volume per effect so the auto-mix is balanced. */
export const SFX_GAIN: Record<SfxName, number> = {
  coin: 0.45,
  cash: 0.55,
  whoosh: 0.5,
  swipe: 0.4,
  pop: 0.5,
  snip: 0.8,
  impact: 0.75,
  tick: 0.45,
  fail: 0.55,
  drain: 0.45,
  riser: 0.5,
  ding: 0.55,
  bubble: 0.5,
  type: 0.4,
  boom: 0.8,
  heartbeat: 0.7,
  notif: 0.6,
  rain: 0.35,
  boing: 0.45,
  rewind: 0.5,
  scratch: 0.6,
  calc: 0.45,
  knock: 0.7,
  trombone: 0.5,
  buzz: 0.6,
  sent: 0.5,
  crickets: 0.55,
  gulp: 0.6,
  crack: 0.6,
  stamp: 0.7,
  beep: 0.35,
};

export type SfxCue = {frame: number; name: SfxName; gain?: number};
