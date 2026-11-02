import {makeSeries, seriesQA} from '../series/engine/view';
import type {SeriesSpec} from '../series/engine/types';
import {C} from '../theme';

// MÊME SALAIRE #2 — « Black Friday ». Times in BEATS (112 BPM = 0.536 s).
//   Jo : 340 - (99 + 90 + 60 + 150 + 22 = 421)          = -81   « 681 € d'économies » (330-99)+(300-90)+(150-60)+(300-150)
//   Sam: 520 - 3 commandes × 55 € (19+12+15+9)           = 355   pour éviter 4,99 € de livraison : +36 € d'achats
//   Max: 610 - manteau 84 € (prix suivi 120 €, -30 % réel) = 526   vraie économie : 36 €
//   Casque « -70 % » : 99 € ; il était à 109 € le mois d'avant -> vraie remise (109-99)/109 = 9 %.

const L = (en: string, fr: string, es: string) => ({en, fr, es});

export const spec: SeriesSpec = {
  id: 'ms02',
  n: 2,
  title: L('Black Friday', 'Black Friday', 'Black Friday'),
  start: {jo: 340, sam: 520, max: 610},
  expect: {jo: -81, sam: 355, max: 526},
  hook: {
    label: L('THE DAY AFTER BLACK FRIDAY', 'LE LENDEMAIN DU BLACK FRIDAY', 'EL DÍA DESPUÉS DEL BLACK FRIDAY'),
    question: L('Who actually got a {deal}?', 'Qui a vraiment fait une {affaire} ?', '¿Quién hizo de verdad un {chollo}?'),
    rewind: L('BLACK FRIDAY, 9 AM', 'BLACK FRIDAY, 9 H', 'BLACK FRIDAY, 9:00'),
    poses: {sam: 'shrug'},
    faces: {sam: 'neutral'},
  },
  scenes: [
    // ---------------------------------------------------------------- the notifications
    {
      beats: 14,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('BLACK FRIDAY', 'BLACK FRIDAY', 'BLACK FRIDAY'),
      labelColor: C.red,
      poses: {jo: 'phone', max: 'relaxed', sam: 'phone'},
      faces: {jo: 'neutral', max: 'smug', sam: 'neutral'},
      events: [
        {at: 0, who: 'jo', hold: 'phone'},
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.4, who: 'jo', pose: 'shock', face: 'shock', sfx: 'notif'},
        {at: 0.9, who: 'jo', hold: null, pose: 'fist', face: 'happy', act: 'jump', say: L('70% OFF?! BUYING IT!', '-70 % ?! J’ACHÈTE !', '¿¡-70 %!? ¡LO COMPRO!'), len: 2.2},
        {at: 3.2, who: 'sam', face: 'happy', say: L('Free shipping over $50…', 'Livraison offerte dès 50 €…', 'Envío gratis desde 50 €…'), len: 2.4},
        {at: 5.8, who: 'max', pose: 'handUp', say: L('I have my list.', 'Moi, j’ai ma liste.', 'Yo tengo mi lista.'), len: 2},
        {at: 8.0, who: 'jo', pose: 'shrug', face: 'neutral', say: L('Your what?', 'Ta quoi ?', '¿Tu qué?'), len: 1.6},
        {at: 8.0, who: 'sam', hold: null, pose: 'shrug', face: 'neutral', say: L('Your what?', 'Ta quoi ?', '¿Tu qué?'), len: 1.6},
        {at: 8.0, who: 'max', facing: -1},
        {at: 9.8, who: 'max', pose: 'crossArms', face: 'smug', act: 'nod', facing: 1},
        {at: 10, who: 'jo', pose: 'phone', hold: 'phone', face: 'happy'},
        {at: 10, who: 'sam', pose: 'phone', hold: 'phone', face: 'happy'},
      ],
      captions: [{at: 10, len: 3.8, text: L('70% off… {70% off what}?', '-70 %… {mais de quoi} ?', '-70 %… {¿pero de qué?}')}],
    },
    // ---------------------------------------------------------------- Jo: the "savings"
    {
      beats: 16,
      set: 'shop',
      cast: ['jo'],
      itemStyle: 'spree',
      poses: {jo: 'fist'},
      faces: {jo: 'happy'},
      items: [
        {at: 2.0, icon: 'headphones', label: L('Headphones -70%', 'Casque -70 %', 'Cascos -70 %'), price: 99, side: 1},
        {at: 3.8, icon: 'vacuum', label: L('Vacuum -70%', 'Aspirateur -70 %', 'Aspiradora -70 %'), price: 90, side: -1},
        {at: 6.4, icon: 'watch', label: L('Watch -60%', 'Montre -60 %', 'Reloj -60 %'), price: 60, side: 1},
        {at: 8.2, icon: 'tv', label: L('TV -50%', 'TV -50 %', 'Tele -50 %'), price: 150, side: -1},
        {at: 10.0, icon: 'bag', label: L('12 pairs of socks', '12 paires de chaussettes', '12 pares de calcetines'), price: 22, side: 1},
      ],
      events: [
        {at: 0, who: 'jo', act: 'dance', actLen: 1.8, say: L('It’s SAVING money!', 'C’est des ÉCONOMIES !', '¡Es AHORRAR!'), len: 2},
        {at: 8.3, who: 'jo', act: 'dance', actLen: 1.2},
        {at: 10.9, who: 'jo', pose: 'shock', face: 'shock', act: 'tremble', actLen: 1.2, facing: 1},
        {at: 12.2, who: 'jo', pose: 'floor', face: 'sad', act: 'pop', sfx: 'trombone'},
      ],
      stamps: [
        {at: 4.6, until: 6.2, text: L('YOU HAVE 2 ALREADY', 'TU EN AS DÉJÀ 2', 'YA TIENES 2'), y: 560, size: 56, rot: 6},
        {at: 10.9, text: L('OVERDRAWN', 'DÉCOUVERT', 'EN ROJO'), size: 100, shake: true, stop: true},
      ],
      captions: [{at: 12.4, len: 3.6, hl: C.red, text: L('“$681 saved”… and {-$81} in the bank.', '« 681 € d’économies »… et {-81 €} sur le compte.', '«681 € ahorrados»… y {-81 €} en la cuenta.')}],
    },
    // ---------------------------------------------------------------- Sam: "free shipping"
    {
      beats: 19,
      set: 'bedroom',
      cast: ['sam'],
      itemStyle: 'quick',
      poses: {sam: 'phone'},
      faces: {sam: 'neutral'},
      items: [
        {at: 1.8, icon: 'phone', label: L('Phone case', 'Coque', 'Funda'), price: 19, side: 1},
        {at: 3.0, icon: 'laptop', label: L('Cable', 'Câble', 'Cable'), price: 12, side: -1},
        {at: 4.2, icon: 'coffee', label: L('Mug', 'Mug', 'Taza'), price: 15, side: 1},
        {at: 5.4, icon: 'bag', label: L('Socks', 'Chaussettes', 'Calcetines'), price: 9, side: -1},
        {at: 13.0, icon: 'parcel', label: L('Order #2', 'Commande 2', 'Pedido 2'), price: 55, side: 1},
        {at: 14.2, icon: 'parcel', label: L('Order #3', 'Commande 3', 'Pedido 3'), price: 55, side: -1},
      ],
      events: [
        {at: 0, who: 'sam', hold: 'phone'},
        {at: 0.2, who: 'sam', say: L('Free shipping over $50…', 'Livraison offerte dès 50 €…', 'Envío gratis desde 50 €…'), len: 1.6},
        {at: 6.6, who: 'sam', hold: null, pose: 'fist', face: 'happy', act: 'jump', say: L('I saved $4.99!', 'J’ai économisé 4,99 € !', '¡Me ahorré 4,99 €!'), len: 2.2},
        {at: 8.8, who: 'sam', pose: 'shock', face: 'shock', act: 'pop'},
        {at: 12.2, who: 'sam', pose: 'phone', hold: 'phone', face: 'neutral', say: L('OK… one more site.', 'Bon… encore un site.', 'Bueno… otra web.'), len: 2},
        {at: 15.6, who: 'sam', hold: null, pose: 'shrug', face: 'sad'},
      ],
      stamps: [{at: 8.8, until: 12.2, text: L('+$36 OF STUFF', '+36 € D’ACHATS', '+36 € DE COMPRAS'), y: 600, size: 72, rot: -6}],
      captions: [
        {at: 9.0, len: 3.2, hl: C.red, text: L('To save {$4.99}, he spent {$36} more.', 'Pour économiser {4,99 €}, il a dépensé {36 €} de plus.', 'Para ahorrar {4,99 €}, gastó {36 €} más.')},
        {at: 15.8, len: 3.2, hl: C.red, text: L('Total: {$165} of “free shipping”.', 'Total : {165 €} de « livraison offerte ».', 'Total: {165 €} de «envío gratis».')},
      ],
      question: {at: 15.6, who: 'sam'},
    },
    // ---------------------------------------------------------------- Max: the list
    {
      beats: 16,
      set: 'street',
      cast: ['max'],
      itemStyle: 'quick',
      poses: {max: 'relaxed'},
      items: [{at: 6.2, icon: 'coat', label: L('Coat (real -30%)', 'Manteau (-30 % réel)', 'Abrigo (-30 % real)'), price: 84, side: 1}],
      events: [
        {at: 0.2, who: 'max', pose: 'handUp', face: 'happy', say: L('Me? I have my list.', 'Moi, j’ai ma liste.', 'Yo tengo mi lista.'), len: 2.2},
        {at: 2.6, who: 'max', pose: 'phone', hold: 'phone', face: 'smug'},
        {at: 6.0, who: 'max', hold: null},
        {at: 7.4, who: 'max', pose: 'thumbsUp', face: 'happy', say: L('Planned. Real saving: $36.', 'Prévu. Vraie économie : 36 €.', 'Previsto. Ahorro real: 36 €.'), len: 2.4},
        {at: 10.0, who: 'jo', enter: 'left', pose: 'handUp', face: 'happy'},
        {at: 10.2, who: 'jo', say: L('Max! A TV at 80% off!', 'Max ! Une TV à -80 % !', '¡Max! ¡Una tele al -80 %!'), len: 2},
        {at: 12.2, who: 'max', pose: 'crossArms', face: 'smug', facing: -1, say: L('24-hour rule.', 'Règle des 24 h.', 'Regla de las 24 h.'), len: 1.8},
        {at: 14.0, who: 'jo', pose: 'shock', face: 'shock', say: L('But it ends at midnight!', 'Mais ça finit à minuit !', '¡Pero acaba a medianoche!'), len: 2},
        {at: 14.6, who: 'max', face: 'wink', act: 'nod'},
      ],
      notif: {at: 2.6, len: 3.4, app: L('NOTES', 'NOTES', 'NOTAS'), title: L('Black Friday list (October)', 'Liste Black Friday (octobre)', 'Lista Black Friday (octubre)'), body: L('Winter coat, usual price: $120', 'Manteau d’hiver, prix suivi : 120 €', 'Abrigo de invierno, precio: 120 €')},
      stamps: [{at: 6.6, until: 9.2, text: L('REAL DEAL', 'VRAIE PROMO', 'CHOLLO REAL'), x: 790, y: 1265, size: 48, rot: -8, color: C.gold}],
    },
    // ---------------------------------------------------------------- the 3 rules
    {
      beats: 16,
      set: 'stage',
      cast: ['max'],
      pattern: 'grid',
      wallets: false,
      poses: {max: 'handUp'},
      faces: {max: 'happy'},
      title: L('THE 3 RULES', 'LES 3 RÈGLES', 'LAS 3 REGLAS'),
      subtitle: L('BLACK FRIDAY', 'BLACK FRIDAY', 'BLACK FRIDAY'),
      cards: [
        {at: 1, who: 'jo', text: L('Check the old price, not the crossed-out one', 'Vérifie le prix d’avant, pas le prix barré', 'Mira el precio de antes, no el tachado'), result: L('-9%', '-9 %', '-9 %'), good: false},
        {at: 4.6, who: 'sam', text: L('Free shipping, count what you add', 'Livraison offerte, calcule ce que tu ajoutes', 'Envío gratis, cuenta lo que añades'), result: L('+$36', '+36 €', '+36 €'), good: false},
        {at: 8.2, who: 'max', text: L('Buy your list, wait 24h for the rest', 'Achète ta liste, attends 24 h pour le reste', 'Compra tu lista, espera 24 h para lo demás'), result: L('-$36', '-36 €', '-36 €'), good: true},
      ],
      events: [
        {at: 1, who: 'max', pose: 'pointUp', face: 'smug'},
        {at: 4.6, who: 'max', pose: 'think', face: 'neutral'},
        {at: 8.2, who: 'max', pose: 'thumbsUp', face: 'happy'},
        {at: 11.8, who: 'max', pose: 'fist', act: 'jump', amount: 0.6},
      ],
      captions: [
        {at: 1.2, len: 3.2, hl: C.red, text: L('“70% off” headphones: {$109} last month.', 'Casque « -70 % » : {109 €} le mois d’avant.', 'Cascos «-70 %»: {109 €} el mes anterior.')},
        {at: 4.8, len: 3.2, hl: C.red, text: L('{+$36} of stuff to avoid {$4.99}.', '{+36 €} d’achats pour éviter {4,99 €}.', '{+36 €} de compras para evitar {4,99 €}.')},
        {at: 8.4, len: 3.2, text: L('1 planned buy, {$36} really saved.', '1 achat prévu, {36 €} économisés pour de vrai.', '1 compra prevista, {36 €} ahorrados de verdad.')},
        {at: 11.8, len: 4.2, text: L('A deal is only a deal if {it was planned}.', 'Une promo n’est une affaire que si {c’était prévu}.', 'Una oferta solo es un chollo si {estaba prevista}.')},
      ],
    },
    // ---------------------------------------------------------------- one week later
    {
      beats: 15,
      set: 'room',
      cast: ['jo', 'max', 'sam'],
      label: L('ONE WEEK LATER', '1 SEMAINE PLUS TARD', '1 SEMANA DESPUÉS'),
      labelColor: C.gold,
      poses: {jo: 'relaxed', max: 'crossArms', sam: 'relaxed'},
      guest: {in: 0.6, out: 5.2},
      events: [
        {at: 2.2, who: 'guest', pose: 'handUp', face: 'happy', say: L('Package for Jo!', 'Colis pour Jo !', '¡Paquete para Jo!'), len: 2},
        {at: 4.2, who: 'jo', pose: 'fist', face: 'happy', act: 'jump', say: L('My vacuum!', 'Mon aspirateur !', '¡Mi aspiradora!'), len: 2},
        {at: 6.4, who: 'max', facing: -1, say: L('You already have 2.', 'Tu en as déjà 2.', 'Ya tienes 2.'), len: 2},
        {at: 8.6, who: 'jo', pose: 'proud', face: 'smug', say: L('Yes, but this one was 70% off.', 'Oui, mais lui était à -70 %.', 'Sí, pero esta estaba al -70 %.'), len: 2.6},
        {at: 9.8, who: 'max', pose: 'facepalm', face: 'tired', sting: true},
        {at: 9.8, who: 'sam', pose: 'handsOnHead', face: 'shock', act: 'tremble'},
      ],
      freeze: {at: 11.4, stamp: L('TO BE CONTINUED…', 'À SUIVRE…', 'CONTINUARÁ…')},
    },
  ],
  next: L('The surprise bill', 'La facture surprise', 'La factura sorpresa'),
  disclaimer: L(
    'Simplified example, made-up shops and prices.\nNot financial advice.',
    'Exemple simplifié, boutiques et prix fictifs.\nPas un conseil financier.',
    'Ejemplo simplificado, tiendas y precios ficticios.\nNo es consejo financiero.',
  ),
  post: {
    title: L('Black Friday: 70% off… off what?', 'Black Friday : -70 %… mais de quoi ?', 'Black Friday: -70 %… ¿pero de qué?'),
    caption: L(
      'Jo “saved $681” and ended at -$81. Sam spent $36 to avoid $4.99 of shipping. Max bought ONE thing. What did you buy? Comment your color 👇',
      'Jo a « économisé 681 € » et finit à -81 €. Sam a dépensé 36 € pour éviter 4,99 € de livraison. Max a acheté UNE chose. Et toi, t’as acheté quoi ? Commente ta couleur 👇',
      'Jo «ahorró 681 €» y acabó en -81 €. Sam gastó 36 € para evitar 4,99 € de envío. Max compró UNA cosa. ¿Y tú qué compraste? Comenta tu color 👇',
    ),
    hashtags: L(
      '#blackfriday #money #budget #shopping #personalfinance #animation #samesalary',
      '#blackfriday #argent #budget #promo #financespersonnelles #animation #mêmesalaire',
      '#blackfriday #dinero #presupuesto #ofertas #finanzaspersonales #animacion #mismosueldo',
    ),
    coverAt: 1.6,
  },
};

const built = makeSeries(spec);
export const ms02 = built.episode;
export const QA = seriesQA(built.plan);
export const PLAN = built.plan;
