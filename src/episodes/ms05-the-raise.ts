import {fvMonthly} from '../lib/finance';
import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #5 — « L'augmentation ». Times in BEATS (112 BPM).
// +200 €/mois pour les trois. Départ : 300 € chacun.
//   Jo : forfait 30 + salle 40 + leasing 250 = +320 €/mois  -> 300 + 200 - 320 = 180   (-120 €/mois)
//   Sam: livraisons 80 + snacks 45 + applis 35 + cafés 40 = 200 -> 300 (rien n'a changé)
//   Max: 100 €/mois placés (virement auto) + 100 € de plaisir -> 300 + 200 - 100 = 400
//   100 €/mois pendant 5 ans à 5 %/an (composés mensuellement) = FIVE_YEARS

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const RAISE = 200;
const JO_NEW = [30, 40, 250];
const JO_EXTRA = JO_NEW.reduce((a, b) => a + b, 0); // 320
const SAM_LEAKS = [80, 45, 35, 40];
const FIVE_YEARS = Math.round(fvMonthly(100, 0.05, 60)); // 6801
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');

export const spec: SeriesSpec = {
  id: 'ms05',
  n: 5,
  title: L('The raise', 'L’augmentation', 'El aumento'),
  start: {jo: 300, sam: 300, max: 300},
  expect: {jo: 300 + RAISE - JO_EXTRA, sam: 300 + RAISE - SAM_LEAKS.reduce((a, b) => a + b, 0), max: 300 + RAISE - 100},
  hook: {
    line: L('SAME RAISE.', 'MÊME AUGMENTATION.', 'MISMO AUMENTO.'),
    label: L('ONE MONTH LATER', 'UN MOIS PLUS TARD', 'UN MES DESPUÉS'),
    question: L('Same +$200. {Why} so different?', 'Mêmes +200 €. {Pourquoi} ça ?', 'Mismos +200 €. ¿{Por qué}?'),
    rewind: L('RAISE DAY', 'LE JOUR DE L’AUGMENTATION', 'EL DÍA DEL AUMENTO'),
  },
  scenes: [
    // ---------------------------------------------------------------- the announcement (office)
    {
      beats: 15,
      set: 'office',
      cast: ['jo', 'max', 'sam'],
      label: L('MONDAY, 9 AM', 'LUNDI, 9 H', 'LUNES, 9:00'),
      poses: {jo: 'relaxed', max: 'relaxed', sam: 'relaxed'},
      faces: {jo: 'tired', max: 'neutral', sam: 'tired'},
      guest: {in: 0.4, out: 6.6},
      wallets: 2.4,
      events: [
        {at: 0.4, who: 'sam', x: 740},
        {at: 1.8, who: 'guest', pose: 'handUp', face: 'happy', say: L('+$200 a month for everyone!', '+200 € par mois pour tous !', '¡+200 € al mes para todos!'), len: 2.4},
        {at: 2.6, who: 'jo', money: RAISE, pose: 'fist', face: 'happy', act: 'jump'},
        {at: 3.0, who: 'sam', money: RAISE, pose: 'fist', face: 'happy'},
        {at: 3.4, who: 'max', money: RAISE, pose: 'thumbsUp', face: 'smug', act: 'nod'},
        {at: 4.4, who: 'jo', act: 'dance', actLen: 1.8, say: L('New car for me!', 'Je change de voiture !', '¡Me cambio de coche!'), len: 2.2},
        {at: 6.8, who: 'max', say: L('I’ll invest half.', 'Moi, je place la moitié.', 'Yo invierto la mitad.'), len: 2.2},
        {at: 9.2, who: 'jo', pose: 'shrug', face: 'shock', say: L('HALF?!', 'LA MOITIÉ ?!', '¿¡LA MITAD!?'), len: 1.8},
        {at: 9.2, who: 'sam', pose: 'shrug', face: 'shock', say: L('HALF?!', 'LA MOITIÉ ?!', '¿¡LA MITAD!?'), len: 1.8},
        {at: 9.2, who: 'max', facing: -1},
        {at: 11.0, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod', facing: 1},
      ],
      captions: [{at: 11.2, len: 3.8, text: L('Same raise. {Three different months}.', 'Même augmentation. {Trois mois différents}.', 'Mismo aumento. {Tres meses distintos}.')}],
    },
    // ---------------------------------------------------------------- Jo: lifestyle upgrade (street)
    {
      beats: 17,
      set: 'street',
      cast: ['jo'],
      itemStyle: 'spree',
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.0, icon: 'phone', label: L('Premium plan', 'Forfait premium', 'Tarifa premium'), price: JO_NEW[0], side: 1},
        {at: 4.0, icon: 'shoe', label: L('Fancy gym', 'Salle de sport', 'Gimnasio top'), price: JO_NEW[1], side: -1},
        {at: 6.2, icon: 'car', label: L('Car lease', 'Leasing voiture', 'Renting coche'), price: JO_NEW[2], side: 1},
      ],
      events: [
        {at: 0, who: 'jo', act: 'dance', actLen: 1.8, say: L('+$200? Treat yourself!', '+200 € ? Je me fais plaisir !', '¿+200 €? ¡Me doy un capricho!'), len: 2},
        {at: 8.0, who: 'jo', pose: 'proud', face: 'smug', say: L('I deserve it!', 'Je le mérite !', '¡Me lo merezco!'), len: 2},
        {at: 10.6, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.4, facing: 1},
        {at: 13.8, who: 'jo', pose: 'kneel', face: 'sad', act: 'pop', sfx: 'trombone'},
      ],
      stamps: [{at: 10.6, text: L('-$120/MONTH', '-120 €/MOIS', '-120 €/MES'), size: 96, shake: true, stop: true}],
      captions: [
        {at: 10.8, len: 3.0, hl: C.red, text: L(`Salary {+$${RAISE}}. Spending {+$${JO_EXTRA}}.`, `Salaire {+${RAISE} €}. Dépenses {+${JO_EXTRA} €}.`, `Sueldo {+${RAISE} €}. Gastos {+${JO_EXTRA} €}.`)},
        {at: 14.0, len: 3.0, hl: C.red, text: L('He earns more… and has {less} left.', 'Il gagne plus… et il lui reste {moins}.', 'Gana más… y le queda {menos}.')},
      ],
    },
    // ---------------------------------------------------------------- Sam: the raise evaporates (kitchen)
    {
      beats: 16,
      set: 'kitchen',
      cast: ['sam'],
      itemStyle: 'leak',
      day: 1,
      poses: {sam: 'relaxed'},
      faces: {sam: 'happy'},
      items: [
        {at: 2.8, icon: 'burger', label: L('Takeout', 'Livraisons', 'Delivery'), price: SAM_LEAKS[0], day: 5},
        {at: 4.4, icon: 'bag', label: L('Snacks', 'Snacks', 'Snacks'), price: SAM_LEAKS[1], day: 11},
        {at: 6.0, icon: 'phone', label: L('Apps', 'Applis', 'Apps'), price: SAM_LEAKS[2], day: 17},
        {at: 7.6, icon: 'coffee', label: L('Coffees', 'Cafés', 'Cafés'), price: SAM_LEAKS[3], day: 24},
      ],
      events: [
        {at: 0.2, who: 'sam', act: 'nod', say: L('With $200 more, I’m fine.', 'Avec 200 € de plus, tranquille.', 'Con 200 € más, tranquilo.'), len: 2.4},
        {at: 3.0, who: 'sam', pose: 'phone', hold: 'phone', face: 'happy'},
        {at: 7.8, who: 'sam', pose: 'relaxed', hold: null, face: 'happy'},
        {at: 9.4, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'tremble', say: L('Where did my $200 go?!', 'Où sont passés mes 200 € ?!', '¿¡Dónde están mis 200 €!?'), len: 2.6},
        {at: 12.0, who: 'sam', pose: 'shrug', face: 'sad'},
      ],
      question: {at: 12.0, who: 'sam'},
      captions: [{at: 12.2, len: 3.8, hl: C.red, text: L('The raise {evaporated}.', 'L’augmentation s’est {évaporée}.', 'El aumento se {evaporó}.')}],
    },
    // ---------------------------------------------------------------- Max: half invested, automatically (bank)
    {
      beats: 14,
      set: 'bank',
      cast: ['max'],
      poses: {max: 'relaxed'},
      jars: [{label: L('INVESTED', 'PLACEMENT', 'INVERSIÓN'), budget: 100, start: 0, color: C.green, account: true}],
      transfers: [{at: 2.4, jar: 0, amount: 100}],
      events: [
        {at: 0.2, who: 'max', pose: 'handUp', face: 'happy', say: L('+$200? I split it.', '+200 € ? Je coupe en deux.', '¿+200 €? Lo parto en dos.'), len: 2.2},
        {at: 2.4, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 4.6, who: 'max', pose: 'thumbsUp', face: 'happy', say: L('$100 invested every month.', '100 € placés chaque mois.', '100 € invertidos cada mes.'), len: 2.4},
        {at: 7.2, who: 'max', pose: 'fist', face: 'happy', act: 'dance', actLen: 1.6, say: L('And $100 to enjoy.', 'Et 100 € pour me faire plaisir.', 'Y 100 € para disfrutar.'), len: 2.4},
        {at: 10.2, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod'},
      ],
      stamps: [{at: 3.0, until: 6.8, text: L('AUTOMATIC', 'AUTOMATIQUE', 'AUTOMÁTICO'), x: 770, y: 470, size: 46, rot: -12, color: C.gold}],
      captions: [{at: 10.2, len: 3.8, text: L('His lifestyle rises… {slower than his pay}.', 'Son train de vie monte… {moins vite que son salaire}.', 'Su nivel de vida sube… {más lento que su sueldo}.')}],
    },
    // ---------------------------------------------------------------- the lesson
    {
      beats: 20,
      set: 'stage',
      cast: ['max'],
      pattern: 'rings',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE RAISE', 'L’AUGMENTATION', 'EL AUMENTO'),
      subtitle: L('+$200/MONTH FOR ALL', '+200 €/MOIS POUR TOUS', '+200 €/MES PARA TODOS'),
      cards: [
        {at: 1, who: 'jo', text: L(`New spending, +$${JO_EXTRA} a month`, `Nouvelles dépenses, +${JO_EXTRA} € par mois`, `Gastos nuevos, +${JO_EXTRA} € al mes`), result: L('-$120', '-120 €', '-120 €'), good: false},
        {at: 4.2, who: 'sam', text: L('Gone, in small expenses', 'Évaporée, en petites dépenses', 'Evaporado, en gastos pequeños'), result: L('$0', '0 €', '0 €'), good: false},
        {at: 7.4, who: 'max', text: L('Half invested, half for fun', 'Moitié placée, moitié plaisir', 'Mitad invertida, mitad disfrute'), result: L('+$100', '+100 €', '+100 €'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 7.4, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 12.6, who: 'max', pose: 'fist', act: 'jump', amount: 0.7},
      ],
      reveal: {at: 12.6, label: L('$100/MONTH × 5 YEARS', '100 €/MOIS × 5 ANS', '100 €/MES × 5 AÑOS'), value: FIVE_YEARS, suffix: L(' at 5%', ' à 5 %', ' al 5 %')},
      captions: [{at: 14.6, len: 5.4, text: L('Rule: {half of every raise} goes to savings.', 'Règle : {la moitié de chaque augmentation} va à l’épargne.', 'Regla: {la mitad de cada aumento} va al ahorro.')}],
    },
    // ---------------------------------------------------------------- punchline (office, one month later)
    {
      beats: 14,
      set: 'office',
      cast: ['jo', 'max', 'sam'],
      label: L('ONE MONTH LATER', '1 MOIS PLUS TARD', '1 MES DESPUÉS'),
      labelColor: C.gold,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'smug', max: 'smug', sam: 'neutral'},
      guest: {in: 0.4},
      events: [
        {at: 0.4, who: 'sam', x: 740},
        {at: 1.8, who: 'jo', pose: 'handUp', face: 'happy', say: L('Boss… another raise?', 'Patron… une autre augmentation ?', 'Jefe… ¿otro aumento?'), len: 2.4},
        {at: 4.4, who: 'guest', pose: 'shrug', face: 'neutral', say: L('You just got one!', 'Tu viens d’en avoir une !', '¡Acabas de tener uno!'), len: 2.2},
        {at: 6.8, who: 'jo', pose: 'shrug', face: 'sad', say: L('It’s already spent.', 'Elle est déjà dépensée.', 'Ya está gastado.'), len: 2.2},
        {at: 8.4, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 8.4, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 11.4, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('Forgotten subscriptions', 'Les abonnements oubliés', 'Las suscripciones olvidadas'),
  disclaimer: L(
    'Example: 5%/yr compounded monthly, not guaranteed.\nNot financial advice.',
    'Exemple : 5 %/an composés mensuellement, non garanti.\nPas un conseil financier.',
    'Ejemplo: 5 %/año compuesto mensual, no garantizado.\nNo es consejo financiero.',
  ),
  post: {
    title: L('Same $200 raise. Three different months.', 'Même augmentation de 200 €. Trois mois différents.', 'Mismo aumento de 200 €. Tres meses distintos.'),
    caption: L(
      `Jo turned +$200 into -$120 a month. Sam’s raise evaporated. Max invested half: $${FIVE_YEARS.toLocaleString('en-US')} in 5 years (5%/yr hypothesis). What would you do with a raise? Comment your color 👇`,
      `Jo a transformé +200 € en -120 € par mois. L’augmentation de Sam s’est évaporée. Max en a placé la moitié : ${fr(FIVE_YEARS)} € en 5 ans (hypothèse 5 %/an). Et toi, tu ferais quoi d’une augmentation ? Commente ta couleur 👇`,
      `Jo convirtió +200 € en -120 € al mes. El aumento de Sam se evaporó. Max invirtió la mitad: ${FIVE_YEARS.toLocaleString('es-ES')} € en 5 años (hipótesis 5 %/año). ¿Qué harías tú con un aumento? Comenta tu color 👇`,
    ),
    hashtags: L(
      '#raise #lifestyleinflation #money #investing #personalfinance #animation #samesalary',
      '#augmentation #argent #épargne #investir #financespersonnelles #animation #mêmesalaire',
      '#aumento #dinero #ahorro #invertir #finanzaspersonales #animacion #mismosueldo',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms05 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
