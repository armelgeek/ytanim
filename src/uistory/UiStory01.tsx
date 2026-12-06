// UI STORY #01 — « My paycheck: $2,000 ». A separate motion-design format: a phone-style app screen tells the story.
// Everything is driven by frames (30 fps), deterministic, no randomness. Separate from the MÊME SALAIRE series.
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, H, W} from '../theme';

const FPS = 30;
const sec = (s: number) => Math.round(s * FPS);

const PAY = 2000;
const TX = [
  {label: 'Rent', amt: 650, icon: '🏠'},
  {label: 'Groceries', amt: 180, icon: '🛒'},
  {label: 'Subscriptions', amt: 60, icon: '📺'},
  {label: 'Takeout', amt: 95, icon: '🍕'},
  {label: 'Fuel', amt: 120, icon: '⛽'},
  {label: 'Online shopping', amt: 340, icon: '📦'},
  {label: 'Night out', amt: 80, icon: '🍸'},
  {label: 'New phone (24 mo)', amt: 463, icon: '📱'},
];
const END = PAY - TX.reduce((a, t) => a + t.amt, 0); // 12
const TX_START = 3;
const TX_STEP = 1.6;

const usd = (v: number) => `$${Math.round(v).toLocaleString('en-US')}`;

const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{background: '#1d2030', borderRadius: 36, padding: '34px 40px', boxShadow: '0 12px 0 #0b0d14', ...style}}>{children}</div>
);

const Caption: React.FC<{text: string; opacity: number}> = ({text, opacity}) => (
  <div style={{position: 'absolute', left: 80, right: 80, bottom: 300, textAlign: 'center', fontFamily: FONT.ui, fontWeight: 800, fontSize: 60, color: C.text, opacity, lineHeight: 1.15}}>
    {text}
  </div>
);

export const UiStory01: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = (start: number) => spring({frame: f - sec(start), fps, config: {damping: 14, stiffness: 180}});
  const fadeIn = (start: number, len = 0.4) => interpolate(f, [sec(start), sec(start + len)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // how many transactions have landed so far
  const landed = TX.reduce((n, _, i) => (f >= sec(TX_START + i * TX_STEP) ? n + 1 : n), 0);
  const spent = TX.slice(0, landed).reduce((a, t) => a + t.amt, 0);
  const balance = PAY - spent;

  // scene switches
  const sceneA = f < sec(2.8);
  const tEnd = TX_START + TX.length * TX_STEP + 1;
  const caption = f < sec(2.5) ? `My paycheck: ${usd(PAY)}.` : f < sec(tEnd) ? 'Where did it go?' : f < sec(tEnd + 8) ? 'Here is the list.' : `${usd(END)} left. Three weeks to go.`;
  const sceneD = f >= sec(TX_START + TX.length * TX_STEP + 9);

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0f1220, #171b2e)', fontFamily: FONT.ui, color: C.text}}>
      {/* phone frame */}
      <div style={{position: 'absolute', left: 90, top: 200, width: W - 180, height: 1380, borderRadius: 80, background: '#0b0d14', padding: 40, boxSizing: 'border-box'}}>
        <div style={{width: '100%', height: '100%', borderRadius: 52, background: '#12151f', padding: '50px 44px', boxSizing: 'border-box', overflow: 'hidden'}}>
          {/* header */}
          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 34, color: C.muted, fontWeight: 700}}>
            <span>My account</span>
            <span>Dec</span>
          </div>

          {/* Scene A: paycheck */}
          {sceneA && (
            <div style={{marginTop: 70, opacity: fadeIn(0), transform: `scale(${0.9 + 0.1 * pop(0.2)})`}}>
              <Card style={{textAlign: 'center'}}>
                <div style={{fontSize: 36, color: C.muted, fontWeight: 700}}>PAYCHECK RECEIVED</div>
                <div style={{fontSize: 150, fontWeight: 900, color: C.green, marginTop: 20}}>{usd(PAY)}</div>
              </Card>
            </div>
          )}

          {/* Scene B and C: balance + transactions */}
          {!sceneA && (
            <>
              <Card style={{marginTop: 50, textAlign: 'center'}}>
                <div style={{fontSize: 32, color: C.muted, fontWeight: 700}}>BALANCE</div>
                <div style={{fontSize: 130, fontWeight: 900, color: balance < 300 ? C.red : C.text, marginTop: 6}}>{usd(balance)}</div>
              </Card>

              <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 22}}>
                {TX.map((t, i) => {
                  const start = TX_START + i * TX_STEP;
                  const o = fadeIn(start, 0.3);
                  const slide = interpolate(f, [sec(start), sec(start + 0.35)], [60, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
                  return (
                    <div key={t.label} style={{opacity: o, transform: `translateX(${slide}px)`, display: 'flex', alignItems: 'center', background: '#1d2030', borderRadius: 28, padding: '22px 30px'}}>
                      <span style={{fontSize: 46, marginRight: 24}}>{t.icon}</span>
                      <span style={{flex: 1, fontSize: 40, fontWeight: 700}}>{t.label}</span>
                      <span style={{fontSize: 40, fontWeight: 900, color: C.red}}>-{usd(t.amt)}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Scene D: notification */}
          {sceneD && (
            <div style={{position: 'absolute', left: 60, right: 60, top: 1040, opacity: fadeIn(TX_START + TX.length * TX_STEP + 9, 0.4), transform: `translateY(${(1 - pop(TX_START + TX.length * TX_STEP + 9)) * -80}px)`}}>
              <Card style={{background: '#2a1620'}}>
                <div style={{fontSize: 30, color: C.muted, fontWeight: 700}}>BANK · now</div>
                <div style={{fontSize: 46, fontWeight: 900, marginTop: 8}}>Balance low: {usd(END)} left</div>
                <div style={{fontSize: 34, color: C.muted, marginTop: 8}}>Next paycheck: 18 days</div>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* captions, one at a time */}
      <Caption opacity={1} text={caption} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1760, textAlign: 'center', fontSize: 36, color: C.muted, opacity: 0.8, fontFamily: FONT.ui}}>
        Example figures. Not financial advice.
      </div>
    </AbsoluteFill>
  );
};

export const UI_STORY_01_FRAMES = sec(TX_START + TX.length * TX_STEP + 9 + 6);
export {H};
