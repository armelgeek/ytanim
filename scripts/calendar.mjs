// Publishing calendar of the series, built from the rendered episodes (out/<id>-<lang>/<id>-<lang>.txt).
//   node scripts/calendar.mjs                    (launch date below)
//   node scripts/calendar.mjs --start 2026-11-07
// Output: out/calendrier/calendrier-fr.txt, calendrier-en.txt (readable on a phone) and calendrier.csv.
// Times are given in Madagascar time (the time to type in TikTok Studio / YouTube Studio / Meta Business Suite)
// and in the audience's local time. Rhythm (docs/LANCEMENT.md): 3 episodes on day 1, 2 per day for two weeks,
// then 3 per day.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './common.mjs';

const LAUNCH = '2026-11-07';
const HOME_TZ = 'Indian/Antananarivo';
const args = process.argv.slice(2);
const si = args.indexOf('--start');
const start = si >= 0 ? args[si + 1] : LAUNCH;

const ACCOUNTS = {
  fr: {
    handle: '@budgetbattle_fr',
    tz: 'Europe/Paris',
    city: 'Paris',
    slots: {first: ['12:30', '16:00', '19:30'], early: ['12:30', '19:00'], later: ['12:30', '19:00', '21:30']},
    pin: 'Jaune, bleu ou vert : tu es lequel ? 🟡🔵🟢',
    ep: 'ÉP.',
  },
  en: {
    handle: '@budgetbattle',
    tz: 'America/New_York',
    city: 'New York',
    slots: {first: ['12:00', '15:30', '19:00'], early: ['12:00', '19:00'], later: ['12:00', '19:00', '21:00']},
    pin: 'Yellow, blue or green: which one are you? 🟡🔵🟢',
    ep: 'EP.',
  },
};
const PLATFORMS = 'TikTok · YouTube Shorts · Instagram Reels · Facebook Reels';

/** UTC instant of a wall-clock time in a time zone. */
const zoned = (date, time, tz) => {
  const [y, m, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'})
      .formatToParts(new Date(guess))
      .map((p) => [p.type, p.value]),
  );
  const asTz = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return new Date(guess - (asTz - guess));
};
const fmt = (d, tz, opts) => new Intl.DateTimeFormat('fr-FR', {timeZone: tz, ...opts}).format(d);
const addDays = (date, n) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

// rendered series episodes, in order
const episodes = (lang) =>
  fs
    .readdirSync(path.join(ROOT, 'out'))
    .filter((d) => new RegExp(`^ms\\d+-${lang}$`).test(d) && fs.existsSync(path.join(ROOT, 'out', d, `${d}.mp4`)))
    .sort((a, b) => parseInt(a.slice(2)) - parseInt(b.slice(2)))
    .map((id) => {
      const [title, caption, hashtags] = fs.readFileSync(path.join(ROOT, 'out', id, `${id}.txt`), 'utf8').trim().split(/\n\n/);
      return {id, n: parseInt(id.slice(2)), title, caption, hashtags};
    });

const outDir = path.join(ROOT, 'out', 'calendrier');
fs.mkdirSync(outDir, {recursive: true});
const csv = [['langue', 'compte', 'date_madagascar', 'heure_madagascar', 'heure_public', 'episode', 'video', 'couverture', 'titre', 'legende', 'hashtags', 'commentaire_epingle'].join(';')];
const q = (s) => `"${String(s).replace(/"/g, '""')}"`;

for (const [lang, acc] of Object.entries(ACCOUNTS)) {
  const list = episodes(lang);
  const lines = [`CALENDRIER ${lang.toUpperCase()} · ${acc.handle} · lancement le ${fmt(zoned(start, '12:00', acc.tz), acc.tz, {weekday: 'long', day: 'numeric', month: 'long'})}`, `Heures en heure de Madagascar (à saisir dans TikTok Studio, YouTube Studio, Meta Business Suite).`, `Chaque vidéo sur : ${PLATFORMS}.`, `Commentaire à épingler : ${acc.pin}`, ''];
  let day = 0;
  let k = 0;
  while (k < list.length) {
    const slots = day === 0 ? acc.slots.first : day < 14 ? acc.slots.early : acc.slots.later;
    const date = addDays(start, day);
    for (const time of slots) {
      if (k >= list.length) break;
      const e = list[k++];
      const at = zoned(date, time, acc.tz);
      const home = fmt(at, HOME_TZ, {weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
      lines.push(`■ ${home} (Madagascar) = ${time} ${acc.city} · jour ${day + 1}`);
      lines.push(`  ${acc.ep} ${e.n} · ${e.id}.mp4 + couverture ${e.id}.jpg`);
      lines.push(`  Titre : ${e.title}`);
      lines.push(`  Légende : ${e.caption}`);
      lines.push(`  Hashtags : ${e.hashtags}`);
      lines.push('');
      csv.push([lang, acc.handle, fmt(at, HOME_TZ, {year: 'numeric', month: '2-digit', day: '2-digit'}), fmt(at, HOME_TZ, {hour: '2-digit', minute: '2-digit'}), `${time} ${acc.city}`, e.n, `${e.id}.mp4`, `${e.id}.jpg`, e.title, e.caption, e.hashtags, acc.pin].map(q).join(';'));
    }
    day++;
  }
  lines.push(`Stock : ${list.length} épisodes, publiés jusqu'au jour ${day}.`);
  fs.writeFileSync(path.join(outDir, `calendrier-${lang}.txt`), lines.join('\n') + '\n');
  console.log(path.join(outDir, `calendrier-${lang}.txt`), `${list.length} episodes, ${day} days`);
}
fs.writeFileSync(path.join(outDir, 'calendrier.csv'), '﻿' + csv.join('\n') + '\n');
console.log(path.join(outDir, 'calendrier.csv'));
