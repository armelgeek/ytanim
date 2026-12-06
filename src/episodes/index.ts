// Registry of every episode. Add a file in this folder and list it here:
// it becomes `<id>-en`, `<id>-fr`, `<id>-es` compositions automatically.
import type {Episode} from './types';
import {ep01} from './ep01-same-salary';
import {ep02} from './ep02-layoff';
import {ep03} from './ep03-coffee';
import {ep04} from './ep04-minimum-payment';
import {ep05} from './ep05-start-early';
import {ep06} from './ep06-discipline-3d';
import {ep07} from './ep07-salary-story-3d';
import {ep08} from './ep08-mannequin-world';
import {s1e1} from './s1e1-payday';
import {ms01} from './ms01-payday';
import {ms02} from './ms02-black-friday';
import {ms03} from './ms03-surprise-bill';
import {ms04} from './ms04-pay-in-4';
import {ms05} from './ms05-the-raise';
import {ms06} from './ms06-subscriptions';
import {ms07} from './ms07-coffee';
import {ms08} from './ms08-i-deserve-it';
import {ms09} from './ms09-the-bill';
import {ms10} from './ms10-rent-third';
import {ms11} from './ms11-gambling';
import {ms12} from './ms12-new-car';
import {ms13} from './ms13-zero-percent';
import {ms14} from './ms14-emergency-fund';
import {ms15} from './ms15-compound-interest';
import {ms16} from './ms16-overdraft';
import {ms17} from './ms17-christmas';
import {ms18} from './ms18-holidays';
import {ms19} from './ms19-phone';
import {ms20} from './ms20-cashback';
import {ms21} from './ms21-lending';
import {ms22} from './ms22-bonus';
import {ms23} from './ms23-groceries';
import {ms24} from './ms24-bank-fees';
import {ms25} from './ms25-late-paycheck';
import {ms26} from './ms26-ten-minute-budget';
import {ms27} from './ms27-the-goal';
import {ms28} from './ms28-little-treats';
import {ms29} from './ms29-six-month-check';
import {ms30} from './ms30-one-year-later';
import {ms31} from './ms31-the-comeback';
import {ms32} from './ms32-car-insurance';
import {im01} from './im01-mauvais-destinataire';

export const EPISODES: Episode[] = [ep01, ep02, ep03, ep04, ep05, ep06, ep07, ep08, s1e1, ms01, ms02, ms03, ms04, ms05, ms06, ms07, ms08, ms09, ms10, ms11, ms12, ms13, ms14, ms15, ms16, ms17, ms18, ms19, ms20, ms21, ms22, ms23, ms24, ms25, ms26, ms27, ms28, ms29, ms30, ms31, ms32, im01];

export type {Episode};
