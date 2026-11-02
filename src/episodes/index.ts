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

export const EPISODES: Episode[] = [ep01, ep02, ep03, ep04, ep05, ep06, ep07, ep08, s1e1, ms01, ms02, ms03];

export type {Episode};
