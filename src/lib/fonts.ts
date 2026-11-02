import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

let loaded = false;

/** Load the bundled fonts once (Remotion waits for them before rendering a frame). */
export const ensureFonts = () => {
  if (loaded || typeof document === 'undefined') return; // no-op in Node (QA scripts)
  loaded = true;
  loadFont({family: 'Lilita One', url: staticFile('fonts/LilitaOne.woff2'), weight: '400'});
  loadFont({family: 'DM Serif Display', url: staticFile('fonts/DMSerifDisplay.woff2'), weight: '400'});
  loadFont({family: 'Inter', url: staticFile('fonts/Inter-800.woff2'), weight: '800'});
  loadFont({family: 'Inter', url: staticFile('fonts/Inter-900.woff2'), weight: '900'});
};
