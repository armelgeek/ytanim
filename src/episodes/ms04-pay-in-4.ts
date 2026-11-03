import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #4 — « Paiement en 4x ». FORMAT : l'histoire d'UN personnage (Jo) sur un mois, en boucle :
// on ouvre au restaurant le 28 (« une pizza en 4x ? »), on rembobine 3 semaines, on revient au restaurant.
// Times in BEATS (112 BPM). Every text stays on screen long enough to be read (engine + QA).
//   Jo : 900 le 5 ; 5 achats en 4x (160+400+120+480+240 = 1 400 €) -> 1re échéance 350 € tout de suite
//        -> 550 ; vie courante le 20 (150+80+120+50 = 400) -> 150 le 28. Encore dû : 3 × 350 = 1 050 €.

const L = (en: string, fr: string, es: string) => ({en, fr, es});
const JO = [160, 400, 120, 480, 240];
const JO_TOTAL = JO.reduce((a, b) => a + b, 0); // 1400
const JO_MONTH = JO_TOTAL / 4; // 350
const JO_OWED = JO_MONTH * 3; // 1050
const LIFE = [150, 80, 120, 50];
const fr = (v: number) => v.toLocaleString('fr-FR').replace(/\s/g, ' ');

export const spec: SeriesSpec = {
  id: 'ms04',
  n: 4,
  title: L('Pay in 4', 'Paiement en 4x', 'Pago en 4 plazos'),
  start: {jo: 900, sam: 500, max: 800},
  expect: {jo: 900 - JO_MONTH - LIFE.reduce((a, b) => a + b, 0), sam: 500, max: 800},
  hook: {
    set: 'restaurant',
    cast: ['jo'],
    poses: {jo: 'shrug'},
    faces: {jo: 'sad'},
    line: L('A PIZZA IN 4 PAYMENTS?', 'UNE PIZZA EN 4X ?', '¿UNA PIZZA EN 4 PLAZOS?'),
    label: L('THE 28TH', 'LE 28 DU MOIS', 'EL DÍA 28'),
    question: L('How did Jo {get here}?', 'Comment Jo {en est arrivé là} ?', '¿Cómo {llegó Jo a esto}?'),
    rewind: L('3 WEEKS EARLIER', '3 SEMAINES PLUS TÔT', '3 SEMANAS ANTES'),
  },
  scenes: [
    // ---------------------------------------------------------------- the 5th: everything in 4 (bedroom, night)
    {
      beats: 20,
      set: 'bedroom',
      cast: ['jo'],
      itemStyle: 'spree',
      day: 5,
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.4, icon: 'shoe', label: L('Sneakers (4x)', 'Baskets (4x)', 'Zapatillas (4x)'), price: JO[0] / 4, side: 1},
        {at: 4.4, icon: 'gamepad', label: L('Console (4x)', 'Console (4x)', 'Consola (4x)'), price: JO[1] / 4, side: -1},
        {at: 6.4, icon: 'coat', label: L('Jacket (4x)', 'Veste (4x)', 'Chaqueta (4x)'), price: JO[2] / 4, side: 1},
        {at: 8.4, icon: 'phone', label: L('Phone (4x)', 'Téléphone (4x)', 'Móvil (4x)'), price: JO[3] / 4, side: -1},
        {at: 10.4, icon: 'plane', label: L('Weekend (4x)', 'Week-end (4x)', 'Escapada (4x)'), price: JO[4] / 4, side: 1},
      ],
      events: [
        {at: 0, who: 'jo', act: 'dance', actLen: 2, say: L('No fees? All in 4!', 'Sans frais ? Tout en 4x !', '¿Sin intereses? ¡Todo en 4!')},
        {at: 6.6, who: 'jo', act: 'dance', actLen: 1.6, say: L('It’s almost free!', 'C’est presque gratuit !', '¡Es casi gratis!')},
        {at: 12.2, who: 'jo', pose: 'thumbsUp', face: 'smug', act: 'nod'},
      ],
      captions: [
        {
          at: 12.4,
          len: 7,
          text: L(
            `{$${JO_TOTAL.toLocaleString('en-US')}} of stuff… {$${JO_MONTH}} a month for 4 months.`,
            `{${fr(JO_TOTAL)} €} d’achats… {${JO_MONTH} €} par mois pendant 4 mois.`,
            `{${JO_TOTAL.toLocaleString('es-ES')} €} de compras… {${JO_MONTH} €} al mes durante 4 meses.`,
          ),
        },
      ],
    },
    // ---------------------------------------------------------------- the 12th: Max warns him (street, duo)
    {
      beats: 24,
      set: 'street',
      cast: ['jo', 'max'],
      day: 12,
      wallets: false,
      poses: {jo: 'relaxed', max: 'crossArms'},
      faces: {jo: 'happy', max: 'smug'},
      events: [
        {at: 0.4, who: 'max', pose: 'handUp', say: L('You know pay-in-4 is a loan?', 'Le 4x, c’est un crédit, tu sais ?', '¿Sabes que los plazos son un crédito?')},
        {at: 5.6, who: 'jo', pose: 'shrug', face: 'smug', say: L('But it’s NO FEES!', 'Mais c’est SANS FRAIS !', '¡Pero es SIN INTERESES!')},
        {at: 9.6, who: 'max', pose: 'pointLow', face: 'neutral', say: L(`Every 5th: -$${JO_MONTH}.`, `Le 5 de chaque mois : -${JO_MONTH} €.`, `Cada día 5: -${JO_MONTH} €.`)},
        {at: 11.0, who: 'jo', pose: 'shock', face: 'shock', act: 'pop'},
        {at: 15.2, who: 'jo', pose: 'crossArms', face: 'smug', say: L(`Pff… it’s only $${JO_MONTH}.`, `Pfff… c’est que ${JO_MONTH} €.`, `Bah… son solo ${JO_MONTH} €.`)},
        {at: 19.2, who: 'max', pose: 'facepalm', face: 'tired', act: 'nod'},
      ],
      stamps: [
        {at: 11.0, until: 15.8, text: L(`MONTH 2: -$${JO_MONTH}`, `MOIS 2 : -${JO_MONTH} €`, `MES 2: -${JO_MONTH} €`), x: 600, y: 260, size: 52, rot: -6},
        {at: 12.2, until: 15.8, text: L(`MONTH 3: -$${JO_MONTH}`, `MOIS 3 : -${JO_MONTH} €`, `MES 3: -${JO_MONTH} €`), x: 640, y: 380, size: 52, rot: 4},
        {at: 13.4, until: 15.8, text: L(`MONTH 4: -$${JO_MONTH}`, `MOIS 4 : -${JO_MONTH} €`, `MES 4: -${JO_MONTH} €`), x: 680, y: 500, size: 52, rot: -4},
      ],
      captions: [{at: 19.4, len: 4.6, hl: C.red, text: L(`That’s {$${JO_OWED.toLocaleString('en-US')}} still to pay.`, `Soit {${fr(JO_OWED)} €} encore à payer.`, `O sea, {${JO_OWED.toLocaleString('es-ES')} €} aún por pagar.`)}],
    },
    // ---------------------------------------------------------------- the 20th: nothing left (supermarket)
    {
      beats: 20,
      set: 'supermarket',
      cast: ['jo'],
      itemStyle: 'quick',
      day: 20,
      poses: {jo: 'relaxed'},
      faces: {jo: 'neutral'},
      items: [
        {at: 1.6, icon: 'bag', label: L('Groceries', 'Courses', 'Compra'), price: LIFE[0], side: 1},
        {at: 3.4, icon: 'car', label: L('Transport', 'Transport', 'Transporte'), price: LIFE[1], side: -1},
        {at: 5.2, icon: 'beer', label: L('Night out', 'Sortie', 'Salida'), price: LIFE[2], side: 1},
        {at: 7.0, icon: 'bill', label: L('Bills', 'Factures', 'Facturas'), price: LIFE[3], side: -1},
      ],
      events: [
        {at: 8.8, who: 'jo', pose: 'handsOnHead', face: 'shock', act: 'tremble', say: L('Why do I have nothing left?!', 'Pourquoi j’ai plus rien ?!', '¿¡Por qué no me queda nada!?')},
        {at: 13.0, who: 'jo', pose: 'sad', face: 'sad'},
      ],
      captions: [{at: 13.2, len: 6.6, hl: C.red, text: L('Pay-in-4 already ate {next month’s budget}.', 'Le 4x a déjà mangé {le budget du mois prochain}.', 'Los plazos ya se comieron {el mes que viene}.')}],
    },
    // ---------------------------------------------------------------- the lesson (Max)
    {
      beats: 23,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('PAY IN 4', 'PAIEMENT EN 4X', 'PAGO EN 4 PLAZOS'),
      subtitle: L('IT’S A LOAN', 'C’EST UN CRÉDIT', 'ES UN CRÉDITO'),
      cards: [
        {at: 1, who: 'jo', text: L('No fees, but a debt', 'Sans frais, mais une dette', 'Sin intereses, pero una deuda'), result: L(`$${JO_OWED.toLocaleString('en-US')}`, `${fr(JO_OWED)} €`, `${JO_OWED.toLocaleString('es-ES')} €`), good: false},
        {at: 4.6, who: 'max', text: L('Saves first, pays cash', 'Met de côté, paie comptant', 'Ahorra antes, paga al contado'), result: L('$0 owed', '0 € dû', '0 € de deuda'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 4.6, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 14.8, who: 'max', pose: 'fist', act: 'jump', amount: 0.35},
      ],
      captions: [
        {at: 8.2, len: 5.4, text: L('Pay-in-4 commits your {next paychecks}.', 'Le 4x engage tes {prochains salaires}.', 'Los plazos comprometen {tus próximos sueldos}.')},
        {at: 14.8, len: 7.6, text: L('Simple rule: {can’t pay cash? can’t afford it}.', 'Règle simple : {pas le cash ? pas l’achat}.', 'Regla simple: {¿no hay efectivo? no hay compra}.')},
      ],
    },
    // ---------------------------------------------------------------- back to the restaurant (the 28th)
    {
      beats: 17,
      set: 'restaurant',
      cast: ['jo', 'max', 'sam'],
      label: L('THE 28TH', 'LE 28 DU MOIS', 'EL DÍA 28'),
      labelColor: C.gold,
      wallets: false,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      faces: {jo: 'happy', max: 'smug', sam: 'happy'},
      guest: {in: 0.6, out: 13.4},
      events: [
        {at: 0.6, who: 'sam', x: 740},
        {at: 2.2, who: 'guest', pose: 'handUp', face: 'happy', say: L('That’s $34, please.', '34 €, s’il vous plaît.', '34 €, por favor.')},
        {at: 6.0, who: 'jo', pose: 'thumbsUp', face: 'smug', say: L('Can I pay in 4?', 'Je peux payer en 4x ?', '¿Puedo pagar en 4 plazos?')},
        {at: 9.8, who: 'guest', pose: 'shrug', face: 'tired', say: L('…It’s a pizza.', '… C’est une pizza.', '… Es una pizza.')},
        {at: 11.0, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 11.0, who: 'sam', pose: 'facepalm', face: 'tired'},
      ],
      freeze: {at: 13.4, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The raise', 'L’augmentation', 'El aumento'),
  cta: {
    question: L('Ever paid in 4?', 'Tu as déjà payé en 4x ?', '¿Has pagado a plazos?'),
    prompt: L('Answer YES or NO!', 'Réponds OUI ou NON !', '¡Responde SÍ o NO!'),
  },
  disclaimer: L(
    'Simplified example, made-up purchases.\nNot financial advice.',
    'Exemple simplifié, achats fictifs.\nPas un conseil financier.',
    'Ejemplo simplificado, compras ficticias.\nNo es consejo financiero.',
  ),
  post: {
    title: L('He tried to pay for a pizza in 4…', 'Il a voulu payer sa pizza en 4x…', 'Quiso pagar su pizza en 4 plazos…'),
    caption: L(
      `Jo bought $${JO_TOTAL.toLocaleString('en-US')} of stuff “in 4, no fees”: $${JO_MONTH} a month, $${JO_OWED.toLocaleString('en-US')} still to pay… and nothing left on the 28th. Ever paid in 4? Answer YES or NO 👇`,
      `Jo a acheté pour ${fr(JO_TOTAL)} € « en 4x sans frais » : ${JO_MONTH} € par mois, ${fr(JO_OWED)} € encore à payer… et plus rien le 28. Tu as déjà payé en 4x ? Réponds OUI ou NON 👇`,
      `Jo compró ${JO_TOTAL.toLocaleString('es-ES')} € «en 4 plazos sin intereses»: ${JO_MONTH} € al mes, ${JO_OWED.toLocaleString('es-ES')} € por pagar… y nada el día 28. ¿Has pagado a plazos? Responde SÍ o NO 👇`,
    ),
    hashtags: L(
      '#buynowpaylater #money #budget #debt #personalfinance #animation #budgetbattle',
      '#paiementen4x #argent #budget #crédit #financespersonnelles #animation #budgetbattle',
      '#pagoaplazos #dinero #presupuesto #deuda #finanzaspersonales #animacion #budgetbattle',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms04 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
