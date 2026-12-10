// Publication Facebook de la série MÊME SALAIRE sur la page budgetbattle.tv, via Zernio (même API que scripts/zernio.mjs, TikTok).
//   node scripts/zernio-facebook.mjs status                          état de chaque épisode (zernio/plan-facebook.json)
//   node scripts/zernio-facebook.mjs upload ms01 ms02 …              envoie vidéo + couverture (out/msNN-en/) vers Zernio
//   node scripts/zernio-facebook.mjs schedule --start AAAA-MM-JJ [--count N] [--dry-run]
//                                                                    programme les épisodes « uploaded » dans l'ordre des numéros
// Rythme de lancement (docs/LANCEMENT.md, scripts/calendar.mjs), en heure de Madagascar (UTC+3) :
//   jour 1 : 20 h, 23 h 30, 3 h le lendemain (trois épisodes espacés de 3 à 4 h) ; ensuite 2 par jour, à 20 h et 3 h.
// Garde-fou jeux d'argent identique à TikTok. Un épisode « scheduled » n'est jamais reprogrammé. Arrêt à la première erreur.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLAN = path.join(ROOT, 'zernio', 'plan-facebook.json');
const API = 'https://zernio.com/api/v1';
const PAGE = {platform: 'facebook', username: 'budgetbattle.tv', accountId: '6b1b22bfe60086bb6c37d6cf'}; // page Facebook budgetbattle.tv
const MG = 3 * 3600e3; // Madagascar : UTC+3, pas d'heure d'été
const RISKY = /\b(bets?|betting|gambl\w*|lotter\w*|lotto|casino|poker|odds|jackpot|wagers?|roulette|sportsbook|bookie\w*)\b|sportsbetting/i;
const risky = (text) => (text.match(RISKY) || [null])[0];

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const flag = (name) => args.includes(`--${name}`);

const readPlan = () => (fs.existsSync(PLAN) ? JSON.parse(fs.readFileSync(PLAN, 'utf8')) : {account: PAGE, episodes: []});
const writePlan = (plan) => {
  plan.episodes.sort((a, b) => a.n - b.n);
  fs.mkdirSync(path.dirname(PLAN), {recursive: true});
  fs.writeFileSync(PLAN, JSON.stringify(plan, null, 1) + '\n');
};
const mgLabel = (d) => new Date(d.getTime() + MG).toISOString().slice(0, 16).replace('T', ' ') + ' MG';

// Heure de Madagascar -> instant UTC.
const mgToUtc = (date, time) => {
  const [y, m, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  return new Date(Date.UTC(y, m - 1, d, h, mi) - MG);
};
const addDay = (date, n) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
// Créneaux dans l'ordre : jour 1 = 20 h, 23 h 30, 3 h (lendemain) ; puis 20 h et 3 h (lendemain) chaque jour.
function scheduleSlots(start, count) {
  const out = [];
  for (let k = 0; out.length < count; k++) {
    const day = addDay(start, k);
    const next = addDay(start, k + 1);
    const times = k === 0 ? [[day, '20:00'], [day, '23:30'], [next, '03:00']] : [[day, '20:00'], [next, '03:00']];
    for (const [d, t] of times) if (out.length < count) out.push(mgToUtc(d, t));
  }
  return out;
}

// Appel à l'API Zernio. Le corps passe par stdin, jamais dans la ligne de commande.
function api(method, endpoint, body) {
  const auth = process.env.ZERNIO_API_KEY ? `Bearer ${process.env.ZERNIO_API_KEY}` : 'Bearer proxy-injected';
  const argv = ['-s', '-w', '\n%{http_code}', '-X', method, `${API}${endpoint}`, '-H', `Authorization: ${auth}`, '-H', 'Content-Type: application/json'];
  if (body !== undefined) argv.push('--data-binary', '@-');
  const raw = execFileSync('curl', argv, {input: body === undefined ? '' : JSON.stringify(body), encoding: 'utf8', maxBuffer: 1 << 26});
  const cut = raw.lastIndexOf('\n');
  let data;
  try {
    data = JSON.parse(raw.slice(0, cut));
  } catch {
    data = raw.slice(0, cut);
  }
  return {code: Number(raw.slice(cut + 1)), data};
}

// Envoie un fichier au stockage Zernio (URL présignée puis PUT) et renvoie son URL publique.
function uploadFile(file, contentType) {
  const name = path.basename(file);
  const {code, data} = api('POST', '/media/presign', {filename: name, contentType});
  if (!(code === 200 || code === 201) || !data?.uploadUrl) throw new Error(`presign ${name} : HTTP ${code}`);
  const put = execFileSync('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', '-X', 'PUT', data.uploadUrl, '-H', `Content-Type: ${contentType}`, '--data-binary', `@${file}`], {encoding: 'utf8'}).trim();
  if (put !== '200') throw new Error(`envoi ${name} : HTTP ${put}`);
  return {url: data.publicUrl, key: data.key};
}

// Texte visible dans la vidéo (titres, bulles, étiquettes, « à suivre ») : il est dans le fichier de l'épisode.
const specText = (id) => {
  const dir = path.join(ROOT, 'src', 'episodes');
  const file = fs.readdirSync(dir).find((f) => f.startsWith(`${id}-`) && f.endsWith('.ts'));
  return file ? fs.readFileSync(path.join(dir, file), 'utf8') : '';
};

function cmdUpload(ids) {
  const plan = readPlan();
  for (const id of ids) {
    const dir = path.join(ROOT, 'out', `${id}-en`);
    const mp4 = path.join(dir, `${id}-en.mp4`);
    const jpg = path.join(dir, `${id}-en.jpg`);
    const txt = path.join(dir, `${id}-en.txt`);
    for (const f of [mp4, jpg, txt]) if (!fs.existsSync(f)) throw new Error(`fichier absent : ${f}`);
    const existing = plan.episodes.find((e) => e.id === id);
    if (existing?.status === 'scheduled') {
      console.log(`${id} : déjà programmé, ignoré`);
      continue;
    }
    const content = fs.readFileSync(txt, 'utf8').trim();
    const bad = risky(`${content}\n${specText(id)}`);
    if (bad) {
      console.error(`${id} : refusé, mot à risque « ${bad} » (jeux d'argent) dans le texte ou la vidéo. Rien n'a été envoyé.`);
      continue;
    }
    const video = uploadFile(mp4, 'video/mp4');
    const cover = uploadFile(jpg, 'image/jpeg');
    const rec = {id, n: Number(id.slice(2)), title: content.split('\n')[0], content, video: video.url, cover: cover.url, status: 'uploaded'};
    if (existing) Object.assign(existing, rec);
    else plan.episodes.push(rec);
    writePlan(plan); // sauvegarde après chaque épisode
    console.log(`${id} : envoyé`);
  }
}

// Corps de la requête : un Reel vertical (MP4 9:16) sur la page Facebook, programmé à `at`.
function facebookBody(e, at) {
  return {
    content: e.content,
    mediaItems: [{type: 'video', url: e.video}],
    platforms: [{platform: PAGE.platform, accountId: PAGE.accountId}],
    scheduledFor: at.toISOString(),
    timezone: 'UTC',
  };
}

function cmdSchedule() {
  const plan = readPlan();
  const start = opt('start');
  if (!start || !/^\d{4}-\d{2}-\d{2}$/.test(start)) throw new Error('--start AAAA-MM-JJ est obligatoire (date du jour 1, heure de Madagascar)');
  const count = Number(opt('count', 1000));
  const ready = plan.episodes
    .filter((e) => e.status === 'uploaded')
    .sort((a, b) => a.n - b.n)
    .filter((e) => {
      const bad = risky(`${e.title}\n${e.content}\n${specText(e.id)}`);
      if (bad) console.log(`${e.id} : exclu de la programmation, mot à risque « ${bad} »`);
      return !bad;
    })
    .slice(0, count);
  const slots = scheduleSlots(start, ready.length);
  if (slots[0] && slots[0].getTime() < Date.now() + 5 * 60e3) throw new Error(`premier créneau trop proche : ${mgLabel(slots[0])}`);
  const rows = ready.map((e, i) => ({e, at: slots[i]}));
  if (flag('dry-run')) {
    for (const {e, at} of rows) console.log(`${e.id.padEnd(5)} ${mgLabel(at).padEnd(17)} ${e.title}`);
    return;
  }
  for (const {e, at} of rows) {
    const {code, data} = api('POST', '/posts', facebookBody(e, at));
    const post = data?.post;
    if (!(code === 200 || code === 201) || !post?._id) {
      console.error(`${e.id} : refusé (HTTP ${code}) ${JSON.stringify(data).slice(0, 300)}`);
      break; // on s'arrête à la première erreur : rien n'est reprogrammé à l'aveugle
    }
    Object.assign(e, {status: 'scheduled', slot: at.toISOString(), postId: post._id});
    writePlan(plan);
    console.log(`${e.id} : programmé ${mgLabel(at)} (${post.status}) ${post._id}`);
  }
}

function cmdStatus() {
  const plan = readPlan();
  for (const e of plan.episodes) {
    const when = e.slot ? mgLabel(new Date(e.slot)) : '—';
    console.log(`${e.id.padEnd(5)} ${e.status.padEnd(10)} ${when.padEnd(17)} ${e.title}`);
  }
}

if (cmd === 'status') cmdStatus();
else if (cmd === 'upload') cmdUpload(args.filter((a) => /^ms\d+$/.test(a)));
else if (cmd === 'schedule') cmdSchedule();
else console.log('usage : node scripts/zernio-facebook.mjs status | upload msNN… | schedule --start AAAA-MM-JJ [--count N] [--dry-run]');
