import type React from 'react';
import type {Lang, Txt} from '../lib/i18n';
import type {CompareScript} from '../templates/compare-types';

/** What gets pasted when posting (TikTok / Reels / Shorts). */
export type PostMeta = {
  /** on-platform title (YouTube Shorts) */
  title: Txt;
  /** caption / description — hook + question to drive comments */
  caption: Txt;
  hashtags: Txt;
  /** frame (seconds) used as cover image */
  coverAt?: number;
};

type Base = {
  /** short id used for composition ids: `${id}-${lang}` */
  id: string;
  /** human readable name */
  name: string;
  langs?: Lang[];
  post: PostMeta;
  /** parallel renders per chunk (default 2 = safe for 3D without GPU; 2D episodes can use 4) */
  concurrency?: number;
  /** series engine episode: its music is generated from the script (scripts/series-music.mjs) */
  series?: boolean;
  /** Chromium GL backend for rendering. 2D episodes: 'swiftshader' (7x faster than 'swangle' without GPU). */
  gl?: 'swiftshader' | 'swangle' | 'angle';
};

export type Episode =
  | (Base & {kind: 'compare'; script: CompareScript})
  | (Base & {
      kind: 'custom';
      component: React.FC<{lang: Lang}>;
      durationInFrames: number;
      /** audio-only layer (music + SFX). Lets long 3D films render video in resumable chunks + audio separately. */
      audio?: React.FC<{lang: Lang}>;
    });
