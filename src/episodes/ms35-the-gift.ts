import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #35 — « The gift » (SAISON 2). FORMAT : CALENDRIER DE 12 MOIS (Sam), puis LEÇON (Max).
// Sam achète chaque cadeau d'anniversaire à la dernière minute : 50 $, soit 12 × 50 = 600 $ par an.
// Max met 30 $ par mois dans une cagnotte « cadeaux » : 12 × 30 = 360 $ par an, sans panique.
// Écart : 240 $ par an. Leçon : un budget cadeaux se prépare en janvier, pas la veille à 23 h.
// Soldes : Jo -120 (inchangé), Sam 906 → 856 (un cadeau de dernière minute), Max 4 867 (inchangé).
// Budget Battle = version anglaise : les textes FR/ES reprennent l'anglais (non produits pour ce compte).

const L = (en: string) => ({en, fr: en, es: en});
const us = (v: number) => v.toLocaleString('en-US');
const LAST_MINUTE = 50; // $ par cadeau acheté à la dernière minute
const PLANNED = 30; // $ par cadeau, budget mis de côté chaque mois
const BIRTHDAYS = 12; // par an
const YEAR_LAST = LAST_MINUTE * BIRTHDAYS; // 600
const YEAR_PLANNED = PLANNED * BIRTHDAYS; // 360
const EXTRA = YEAR_LAST - YEAR_PLANNED; // 240
const SAM_START = 906;

export const spec: SeriesSpec = {
  id: 'ms35',
  n: 35,
  title: L('The gift'),
  start: {jo: -120, sam: SAM_START, max: 4867},
  expect: {jo: -120, sam: SAM_START - LAST_MINUTE, max: 4867},
  hook: {
    set: 'street',
    style: 'cold',
    cast: ['sam'],
    beats: 12,
    poses: {sam: 'sad'},
    faces: {sam: 'sad'},
    label: L('BIRTHDAY · TOMORROW'),
    line: L(`$${LAST_MINUTE} GIFT`),
    question: L('Birthday tomorrow, no gift yet. What does the panic cost? {Ask Sam.}'),
    rewind: L('11 PM'),
  },
  scenes: [
    // ---------------------------------------------------------------- Sam at the supermarket, 11 pm
    {
      beats: 20,
      set: 'supermarket',
      cast: ['sam'],
      poses: {sam: 'shock'},
      faces: {sam: 'shock'},
      events: [
        {at: 0.6, who: 'sam', pose: 'shock', face: 'shock', say: L('Birthday tomorrow?! Oops.')},
        {at: 6.0, who: 'sam', pose: 'sad', face: 'sad', say: L('Any gift. Anything.')},
        {at: 13.0, who: 'sam', money: -LAST_MINUTE, pose: 'thumbsUp', face: 'neutral', say: L(`$${LAST_MINUTE}. Done.`)},
      ],
      captions: [{at: 15.0, len: 4.6, hl: C.red, text: L(`Sam: {$${LAST_MINUTE} at 11 pm}.`)}],
    },
    // ---------------------------------------------------------------- Sam's calendar: twelve birthdays (bedroom)
    {
      beats: 28,
      set: 'bedroom',
      cast: ['sam'],
      day: 1,
      dayLabel: L('MONTH'),
      poses: {sam: 'sad'},
      faces: {sam: 'neutral'},
      stamps: [{at: 1.5, until: 25.0, text: L(`$${LAST_MINUTE} / GIFT`), x: 760, y: 470, size: 46, color: C.red}],
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.6, who: 'sam', hold: null, pose: 'shock', face: 'shock', say: L('Twelve birthdays a year?!')},
        {at: 4.0, who: 'sam', day: 3, face: 'neutral'},
        {at: 8.0, who: 'sam', day: 6, face: 'neutral'},
        {at: 12.0, who: 'sam', day: 9, face: 'sad'},
        {at: 16.0, who: 'sam', day: 12, pose: 'sad', face: 'sad', say: L('Every single one. At 11 pm.')},
      ],
      captions: [{at: 21.0, len: 4.6, hl: C.red, text: L(`Sam: {${BIRTHDAYS} gifts} a year.`)}],
    },
    // ---------------------------------------------------------------- the lesson (stage): plan it in January
    {
      beats: 30,
      set: 'stage',
      cast: ['max'],
      pattern: 'rays',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE BIRTHDAY GIFT'),
      subtitle: L('PLAN IT, DON’T PANIC'),
      cards: [
        {at: 1, who: 'sam', text: L(`Last minute: $${LAST_MINUTE}`), result: L(`$${us(YEAR_LAST)} a year`), good: false},
        {at: 3.6, who: 'max', text: L(`Planned: $${PLANNED} each`), result: L(`$${us(YEAR_PLANNED)} a year`), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 6.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.4, who: 'max', pose: 'fist', face: 'happy', act: 'jump', amount: 0.4},
      ],
      reveal: {at: 12.4, label: L('LAST-MINUTE COSTS'), value: EXTRA, suffix: L(' EXTRA A YEAR')},
      captions: [
        {at: 12.6, len: 6.0, text: L(`${BIRTHDAYS} × $${LAST_MINUTE} = {$${us(YEAR_LAST)}}. ${BIRTHDAYS} × $${PLANNED} = {$${us(YEAR_PLANNED)}}.`)},
        {at: 22.4, len: 6.0, text: L(`A gift jar: $${PLANNED} a month. No panic.`)},
      ],
    },
    // ---------------------------------------------------------------- the gag (café): Jo's birthday is next
    {
      beats: 22,
      set: 'cafe',
      cast: ['sam'],
      poses: {sam: 'phone'},
      faces: {sam: 'neutral'},
      notif: {at: 1.6, len: 4.6, app: L('CALENDAR'), title: L('Jo’s birthday: Sunday'), body: L('No gift yet')},
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 6.4, who: 'sam', hold: null, pose: 'shrug', face: 'smug', say: L('Sunday? I have until 11 pm.')},
        {at: 13.0, who: 'sam', pose: 'thumbsUp', face: 'smug', say: L('I will do it at 11 pm. As usual.')},
      ],
      freeze: {at: 19.4, stamp: L('SEASON 2: THE FRIDGE')},
    },
  ],
  next: L('The fridge'),
  cta: {
    question: L('When did you last buy a gift at 11 pm?'),
    prompt: L('Tell me your gift horror story in the comments!'),
  },
  disclaimer: L(`Made-up example: ${BIRTHDAYS} birthdays a year, one gift each.\nNot financial advice.`),
  post: {
    title: L(`${BIRTHDAYS} birthdays: $${us(YEAR_LAST)} or $${us(YEAR_PLANNED)}?`),
    caption: L(
      `Sam buys every birthday gift at 11 pm: $${LAST_MINUTE} each, $${us(YEAR_LAST)} a year. Max puts $${PLANNED} a month in a gift jar: $${us(YEAR_PLANNED)} a year, no panic. The gap is $${EXTRA}. Do you plan your gifts or buy them at the last minute? 👇`,
    ),
    hashtags: L('#gifts #birthday #money #budgettips #personalfinance #animation #budgetbattle'),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms35 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
