import type {Look} from '../components/Stickman';

// "MÊME SALAIRE" — recurring cast. Same silhouette for everyone: ONLY the skin color changes.
// Secondary characters are neutral grey so the three colors always pop.

export type CastMember = {id: string; name: string; color: string; shade: string; light: string};

export const CAST = {
  jo: {id: 'jo', name: 'Jo', color: '#FFD23F', shade: '#D9A514', light: '#FFF1B8'},
  max: {id: 'max', name: 'Max', color: '#3DDC84', shade: '#1E9F57', light: '#C9F7DC'},
  sam: {id: 'sam', name: 'Sam', color: '#4D8DFF', shade: '#2C62D3', light: '#CFE0FF'},
  landlord: {id: 'landlord', name: 'Proprio', color: '#A3A8B4', shade: '#757B88', light: '#E3E5EA'},
} satisfies Record<string, CastMember>;

export type CastId = keyof typeof CAST;

export const lookOf = (c: CastMember): Look => ({body: c.color, shade: c.shade, head: c.color, outline: '#14151a'});

export const SERIES_TITLE = {en: 'SAME SALARY', fr: 'MÊME SALAIRE', es: 'MISMO SUELDO'};

/** The channel that publishes the series (docs/BRAND.md). The handle is shown on the end screen of every episode:
 *  change it here once the accounts are created, then re-render. */
export const CHANNEL = {
  name: 'BUDGET BATTLE',
  // EN = the TikTok account actually created (budget.battle1, the one Zernio publishes to); FR/ES not created yet.
  handle: {en: '@budget.battle1', fr: '@budgetbattle_fr', es: '@budgetbattle_es'},
};
