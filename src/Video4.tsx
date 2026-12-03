import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import data from './scenes4.json';

// ---------- brand ----------
export const BG = '#171310';
export const CREAM = '#EDE3C8';
export const GOLD = '#C9A227';
export const RED = '#C8392F';
export const INK = '#2A211A';
export const SERIF = '"Noto Serif CJK SC","Noto Sans CJK SC",serif';
export const SANS = '"Noto Sans CJK SC",sans-serif';
const DIM = 'rgba(237,227,200,0.55)';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ease-out entrance progress 0->1
export const enter = (frame: number, start: number, dur = 14) =>
  interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
// ease-in exit progress
export const exitP = (frame: number, start: number, dur = 10) =>
  interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
// springy pop (overshoot) for keywords
export const pop = (frame: number, start: number, fps: number) =>
  spring({frame: frame - start, fps, config: {damping: 12, stiffness: 210, mass: 0.7}});
// smooth settle spring (no bounce)
export const settle = (frame: number, start: number, fps: number) =>
  spring({frame: frame - start, fps, config: {damping: 200}});

// ---------- coin mascot (SVG) ----------
export type Mood = 'curious' | 'worried' | 'happy' | 'determined' | 'tired' | 'calm';

const Mouth: React.FC<{mood: Mood}> = ({mood}) => {
  switch (mood) {
    case 'happy':
      return <path d="M84 96 Q100 112 116 96" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case 'worried':
      return <path d="M84 104 Q92 96 100 104 Q108 112 116 104" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case 'determined':
      return <line x1={86} y1={102} x2={114} y2={102} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
    case 'tired':
      return <line x1={88} y1={104} x2={112} y2={100} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
    case 'curious':
      return <circle cx={100} cy={100} r={6} stroke={INK} strokeWidth={5} fill="none" />;
    default:
      return <path d="M86 100 Q100 108 114 100" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  }
};

const Eyes: React.FC<{mood: Mood}> = ({mood}) => {
  if (mood === 'happy') {
    return (
      <>
        <path d="M66 74 Q76 62 86 74" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M114 74 Q124 62 134 74" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M64 52 L88 46" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M112 46 L136 52" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </>
    );
  }
  if (mood === 'tired') {
    return (
      <>
        <line x1={66} y1={72} x2={86} y2={72} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <line x1={114} y1={72} x2={134} y2={72} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </>
    );
  }
  const brow =
    mood === 'worried' ? (
      <>
        <path d="M64 50 L88 58" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M136 50 L112 58" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </>
    ) : mood === 'determined' ? (
      <>
        <path d="M64 54 L88 62" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M136 54 L112 62" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </>
    ) : mood === 'curious' ? (
      <>
        <path d="M64 48 L88 44" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M112 54 L136 54" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </>
    ) : null;
  return (
    <>
      <circle cx={76} cy={74} r={6.5} fill={INK} />
      <circle cx={124} cy={74} r={6.5} fill={INK} />
      {brow}
    </>
  );
};

export const Mascot: React.FC<{
  mood: Mood;
  size?: number;
  armL?: number; // degrees, 0 = hanging down, negative = raised outward
  armR?: number;
  prop?: 'ticket' | 'book' | 'stamp' | null;
  bobAmp?: number;
  style?: React.CSSProperties;
}> = ({mood, size = 240, armL = 12, armR = -12, prop = null, bobAmp = 3, style}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.09) * bobAmp;
  const h = size * 1.25;
  return (
    <div style={{width: size, height: h, transform: `translateY(${bob}px)`, ...style}}>
      <svg width={size} height={h} viewBox="0 0 200 250">
        {/* legs */}
        <line x1={84} y1={196} x2={76} y2={228} stroke={CREAM} strokeWidth={7} strokeLinecap="round" />
        <line x1={116} y1={196} x2={124} y2={228} stroke={CREAM} strokeWidth={7} strokeLinecap="round" />
        {/* body */}
        <path d="M68 148 Q100 132 132 148 L138 200 Q100 214 62 200 Z" fill="none" stroke={CREAM} strokeWidth={5} />
        {/* left arm */}
        <g transform={`rotate(${armL} 70 152)`}>
          <line x1={70} y1={152} x2={70} y2={204} stroke={CREAM} strokeWidth={7} strokeLinecap="round" />
          <circle cx={70} cy={208} r={7} fill={CREAM} />
        </g>
        {/* right arm (+ stamp prop rides the hand) */}
        <g transform={`rotate(${armR} 130 152)`}>
          <line x1={130} y1={152} x2={130} y2={204} stroke={CREAM} strokeWidth={7} strokeLinecap="round" />
          <circle cx={130} cy={208} r={7} fill={CREAM} />
          {prop === 'stamp' ? (
            <g transform="translate(130 208)">
              <rect x={-9} y={-34} width={18} height={26} rx={6} fill={GOLD} />
              <rect x={-22} y={-10} width={44} height={14} rx={3} fill={CREAM} />
            </g>
          ) : null}
        </g>
        {/* head: gold coin */}
        <circle cx={100} cy={80} r={60} fill={GOLD} stroke="#8A6D1C" strokeWidth={4} />
        <circle cx={100} cy={80} r={47} fill="none" stroke="rgba(42,33,26,0.35)" strokeWidth={3} />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
        {/* held props in front of body */}
        {prop === 'ticket' ? (
          <g transform="rotate(-8 100 178)">
            <rect x={58} y={156} width={84} height={46} rx={5} fill={CREAM} />
            <line x1={118} y1={158} x2={118} y2={200} stroke={INK} strokeWidth={2.5} strokeDasharray="4 4" />
            <text x={74} y={188} fontSize={26} fill={INK} fontFamily={SERIF} fontWeight={700}>票</text>
          </g>
        ) : null}
        {prop === 'book' ? (
          <g transform="rotate(3 100 182)">
            <rect x={56} y={154} width={88} height={58} rx={4} fill="none" stroke={GOLD} strokeWidth={5} />
            <line x1={100} y1={154} x2={100} y2={212} stroke={GOLD} strokeWidth={4} />
            <line x1={64} y1={170} x2={92} y2={170} stroke={CREAM} strokeWidth={3.5} />
            <line x1={108} y1={170} x2={136} y2={170} stroke={CREAM} strokeWidth={3.5} />
          </g>
        ) : null}
      </svg>
    </div>
  );
};

// ---------- shared chrome ----------
export const Header: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      top: 84,
      left: 86,
      right: 86,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 50,
    }}
  >
    <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
      <div
        style={{
          width: 44,
          height: 44,
          border: `3px solid ${GOLD}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: GOLD,
          fontFamily: SERIF,
          fontSize: 26,
          fontWeight: 700,
        }}
      >
        账
      </div>
      <div style={{fontFamily: SERIF, fontSize: 34, color: CREAM, letterSpacing: 4}}>人间账本</div>
    </div>
    <div style={{fontFamily: SANS, fontSize: 25, color: DIM, letterSpacing: 2}}>第壹笔 · 沉没成本</div>
  </div>
);

export const SceneWrap: React.FC<{children: React.ReactNode; push?: boolean}> = ({children, push}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const scale = push ? interpolate(frame, [0, durationInFrames], [1, 1.045], clamp) : 1;
  return <AbsoluteFill style={{transform: `scale(${scale})`}}>{children}</AbsoluteFill>;
};

export const BigText: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
  weight?: number;
}> = ({children, size = 96, color = CREAM, style, weight = 700}) => (
  <div style={{fontFamily: SERIF, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...style}}>{children}</div>
);

// ---------- Scene 1: receipt hook ----------
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const receiptIn = enter(frame, 0, 20);
  const titleIn = enter(frame, 3, 13);
  const hl = pop(frame, 30, fps);
  const qIn = settle(frame, 40, fps);
  const pulseA = frame > 55 ? 1 + Math.max(0, Math.sin(frame * 0.22)) * 0.07 : 1;
  const pulseB = frame > 55 ? 1 + Math.max(0, Math.sin(frame * 0.22 + Math.PI)) * 0.07 : 1;
  const rows: Array<[string, string, boolean]> = [
    ['爆米花（大）', '¥35', false],
    ['可乐', '¥18', false],
    ['电影票 · 烂片传', '¥40', true],
  ];
  return (
    <SceneWrap push>
      <BigText
        size={98}
        style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', opacity: titleIn, transform: `translateY(${(1 - titleIn) * -36}px)`}}
      >
        烂片看到一半
      </BigText>
      {/* receipt */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 500,
          width: 600,
          transform: `translateX(-50%) translateY(${(1 - receiptIn) * 560}px) rotate(${-1 + (1 - receiptIn) * 3}deg)`,
          backgroundColor: CREAM,
          color: INK,
          padding: '44px 48px 58px',
          clipPath:
            'polygon(0 0,100% 0,100% calc(100% - 14px),97.5% 100%,95% calc(100% - 14px),92.5% 100%,90% calc(100% - 14px),87.5% 100%,85% calc(100% - 14px),82.5% 100%,80% calc(100% - 14px),77.5% 100%,75% calc(100% - 14px),72.5% 100%,70% calc(100% - 14px),67.5% 100%,65% calc(100% - 14px),62.5% 100%,60% calc(100% - 14px),57.5% 100%,55% calc(100% - 14px),52.5% 100%,50% calc(100% - 14px),47.5% 100%,45% calc(100% - 14px),42.5% 100%,40% calc(100% - 14px),37.5% 100%,35% calc(100% - 14px),32.5% 100%,30% calc(100% - 14px),27.5% 100%,25% calc(100% - 14px),22.5% 100%,20% calc(100% - 14px),17.5% 100%,15% calc(100% - 14px),12.5% 100%,10% calc(100% - 14px),7.5% 100%,5% calc(100% - 14px),2.5% 100%,0 calc(100% - 14px))',
        }}
      >
        <div style={{fontFamily: SERIF, fontSize: 40, fontWeight: 700, textAlign: 'center', letterSpacing: 10}}>人间影院</div>
        <div style={{borderTop: `3px dashed rgba(42,33,26,0.5)`, margin: '26px 0 10px'}} />
        {rows.map(([name, price, hot], i) => {
          const rowIn = enter(frame, 10 + i * 6, 10);
          return (
            <div key={name} style={{position: 'relative', opacity: rowIn, transform: `translateX(${(1 - rowIn) * 26}px)`}}>
              {hot ? (
                <div
                  style={{
                    position: 'absolute',
                    inset: '-6px -14px',
                    backgroundColor: GOLD,
                    opacity: 0.4,
                    transform: `scaleX(${hl})`,
                    transformOrigin: 'left center',
                  }}
                />
              ) : null}
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: SANS,
                  fontSize: 37,
                  padding: '13px 0',
                  fontWeight: hot ? 700 : 400,
                }}
              >
                <span>{name}</span>
                <span style={hot ? {transform: `scale(${0.85 + 0.15 * hl})`, display: 'inline-block'} : undefined}>{price}</span>
              </div>
            </div>
          );
        })}
        <div style={{borderTop: `3px dashed rgba(42,33,26,0.5)`, margin: '12px 0 4px'}} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontSize: 37, fontWeight: 700, paddingTop: 12}}>
          <span>合计</span>
          <span>¥93</span>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1330,
          width: '100%',
          textAlign: 'center',
          fontFamily: SERIF,
          fontSize: 118,
          fontWeight: 700,
          color: CREAM,
          opacity: qIn,
          transform: `scale(${0.92 + 0.08 * qIn})`,
        }}
      >
        <span style={{display: 'inline-block', transform: `scale(${pulseA})`, color: GOLD}}>走</span>
        ，还是
        <span style={{display: 'inline-block', transform: `scale(${pulseB})`, color: GOLD}}>不走</span>？
      </div>
      <Mascot mood="curious" size={225} prop="ticket" style={{position: 'absolute', right: 64, bottom: 96}} />
    </SceneWrap>
  );
};

// ---------- Scene 2: thought bubble + danmu excuses ----------
const Danmu: React.FC<{
  frame: number;
  fps: number;
  start: number;
  text: string;
  style: React.CSSProperties;
  rotate: number;
  phase: number;
}> = ({frame, fps, start, text, style, rotate, phase}) => {
  const {durationInFrames} = useVideoConfig();
  const s = pop(frame, start, fps);
  const fadeOut = exitP(frame, durationInFrames - 12, 10);
  const driftX = Math.sin(frame * 0.045 + phase) * 9;
  const driftY = Math.cos(frame * 0.06 + phase * 1.7) * 7;
  return (
    <div
      style={{
        position: 'absolute',
        backgroundColor: 'rgba(237,227,200,0.10)',
        border: '2px solid rgba(237,227,200,0.55)',
        borderRadius: 999,
        padding: '13px 30px',
        fontFamily: SANS,
        fontSize: 40,
        color: CREAM,
        whiteSpace: 'nowrap',
        opacity: (s > 0 ? 1 : 0) * (1 - fadeOut),
        transform: `translate(${driftX}px, ${driftY}px) rotate(${rotate}deg) scale(${0.6 + 0.4 * s})`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const bubble = pop(frame, 8, fps);
  const line2 = enter(frame, 48, 12);
  const scratch = -128 + Math.sin(frame * 0.55) * 11;
  const rollT = enter(frame, 22, 62);
  const coinX = rollT * 640;
  const coinY = frame > 88 ? (exitP(frame, 88, 16) ** 2) * 420 : 0;
  const coinO = 1 - exitP(frame, 96, 10);
  return (
    <SceneWrap>
      {/* thought bubble */}
      <div style={{position: 'absolute', left: 306, top: 330, width: 724, height: 520, transform: `scale(${bubble})`, opacity: bubble > 0 ? 1 : 0}}>
        <svg width={724} height={520} viewBox="0 0 690 520" preserveAspectRatio="none">
          <ellipse cx={345} cy={225} rx={320} ry={195} fill="none" stroke={CREAM} strokeWidth={5} />
          <circle cx={150} cy={452} r={26} fill="none" stroke={CREAM} strokeWidth={5} />
          <circle cx={196} cy={408} r={38} fill="none" stroke={CREAM} strokeWidth={5} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, paddingBottom: 60}}>
          <div style={{fontFamily: SERIF, fontSize: 106, fontWeight: 700, color: GOLD}}>票都买了！</div>
          <div style={{fontFamily: SERIF, fontSize: 78, fontWeight: 700, color: CREAM, opacity: line2, transform: `translateY(${(1 - line2) * 24}px)`}}>
            不看完，血亏！
          </div>
        </div>
      </div>
      {/* danmu excuse bubbles — the ONLY danmu beat in the film */}
      <Danmu frame={frame} fps={fps} start={30} text="来都来了" rotate={-3} phase={0} style={{top: 178, left: 330}} />
      <Danmu frame={frame} fps={fps} start={52} text="都排这么久了" rotate={2} phase={2.1} style={{top: 918, right: 44}} />
      <Danmu frame={frame} fps={fps} start={74} text="万一后面好看呢" rotate={-2} phase={4.2} style={{top: 1130, left: 452}} />
      {/* rolling coin */}
      <div
        style={{
          position: 'absolute',
          left: 250 + coinX,
          top: 1560 + coinY,
          width: 74,
          height: 74,
          borderRadius: '50%',
          backgroundColor: GOLD,
          border: '4px solid #8A6D1C',
          color: INK,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: SERIF,
          fontSize: 40,
          fontWeight: 700,
          opacity: coinO,
          transform: `rotate(${rollT * 560}deg)`,
        }}
      >
        ¥
      </div>
      <Mascot mood="worried" size={330} armR={scratch} armL={16} style={{position: 'absolute', left: 96, bottom: 210}} />
      <BigText size={64} color={DIM} style={{position: 'absolute', bottom: 130, width: '100%', textAlign: 'center', fontWeight: 400}}>
        —— 多数人的第一反应
      </BigText>
    </SceneWrap>
  );
};

// ---------- Scene 3: ledger concept card ----------
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const wipe = enter(frame, 0, 17);
  const stop = pop(frame, 1, fps);
  const drop = settle(frame, 4, fps);
  const rule = enter(frame, 52, 14);
  const sub = enter(frame, 60, 12);
  const chars = ['沉', '没', '成', '本'];
  return (
    <SceneWrap push>
      <div
        style={{
          position: 'absolute',
          top: 218,
          width: '100%',
          textAlign: 'center',
          fontFamily: SERIF,
          fontSize: 132,
          fontWeight: 700,
          color: GOLD,
          opacity: stop > 0 ? 1 : 0,
          transform: `scale(${0.6 + 0.4 * stop})`,
        }}
      >
        停！
      </div>
      {/* ledger sheet */}
      <div
        style={{
          position: 'absolute',
          left: 76,
          right: 76,
          top: 440,
          height: 1150,
          backgroundColor: '#1F1811',
          border: '2px solid rgba(237,227,200,0.4)',
          clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`,
          backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 90px, rgba(237,227,200,0.13) 90px, rgba(237,227,200,0.13) 92px)',
        }}
      >
        <div style={{position: 'absolute', left: 92, top: 0, bottom: 0, width: 3, backgroundColor: 'rgba(201,162,39,0.5)'}} />
        <div style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: 6}}>
          {chars.map((c, i) => {
            const s = pop(frame, 24 + i * 5, fps);
            return (
              <span
                key={i}
                style={{
                  fontFamily: SERIF,
                  fontSize: 178,
                  fontWeight: 700,
                  color: CREAM,
                  opacity: s > 0 ? 1 : 0,
                  transform: `scale(${0.5 + 0.5 * s}) translateY(${(1 - s) * 30}px)`,
                  display: 'inline-block',
                }}
              >
                {c}
              </span>
            );
          })}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 470,
            left: '50%',
            width: 520,
            height: 5,
            backgroundColor: GOLD,
            transform: `translateX(-50%) scaleX(${rule})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 510,
            width: '100%',
            textAlign: 'center',
            fontFamily: SANS,
            fontSize: 40,
            letterSpacing: 14,
            color: GOLD,
            opacity: sub,
          }}
        >
          SUNK COST
        </div>
        <div
          style={{
            position: 'absolute',
            top: 600,
            width: '100%',
            textAlign: 'center',
            fontFamily: SANS,
            fontSize: 34,
            color: DIM,
            opacity: sub,
          }}
        >
          人间账本 · 第一课
        </div>
        {/* pit + mascot */}
        <div style={{position: 'absolute', bottom: 96, right: 120, width: 250, height: 52, borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.55)'}} />
        <Mascot
          mood="calm"
          size={215}
          armR={-116}
          armL={14}
          style={{position: 'absolute', right: 130, bottom: 120, transform: `translateY(${(1 - drop) * -190}px)`, opacity: drop > 0 ? 1 : 0}}
        />
      </div>
    </SceneWrap>
  );
};

// ---------- Scene 4: definition + coin into the crack ----------
const Strike: React.FC<{frame: number; start: number; width: number}> = ({frame, start, width}) => {
  const p = enter(frame, start, 11);
  return (
    <div
      style={{
        position: 'absolute',
        left: -14,
        top: '52%',
        width,
        height: 9,
        backgroundColor: GOLD,
        transform: `scaleX(${p}) rotate(-2deg)`,
        transformOrigin: 'left center',
      }}
    />
  );
};

const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const head = enter(frame, 3, 12);
  const rowA = enter(frame, 10, 14);
  const rowB = enter(frame, 44, 14);
  const sinkA = exitP(frame, 52, 16);
  const sinkB = exitP(frame, 86, 16);
  const handAngle = interpolate(frame, [0, 63, 126], [0, 360, 720], clamp);
  // coin drop into the crack: falls frames 50-66, impact at 66, 2-frame shake
  const fall = interpolate(frame, [50, 66], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const coinGone = exitP(frame, 66, 4);
  const shakeX = frame === 66 ? 7 : frame === 67 ? -7 : 0;
  return (
    <AbsoluteFill style={{transform: `translateX(${shakeX}px)`}}>
      <SceneWrap push>
        <BigText size={104} style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', opacity: head, transform: `translateY(${(1 - head) * -30}px)`}}>
          说白了——
        </BigText>
        {/* row A: money */}
        <div style={{position: 'absolute', top: 590, left: 110, right: 110, display: 'flex', alignItems: 'center', gap: 44, opacity: (1 - sinkA * 0.3) * rowA, transform: `translateY(${sinkA * 18}px)`}}>
          <svg width={170} height={130} viewBox="0 0 170 130">
            <ellipse cx={85} cy={102} rx={72} ry={20} fill="none" stroke={CREAM} strokeWidth={5} />
            <ellipse cx={85} cy={74} rx={72} ry={20} fill="none" stroke={CREAM} strokeWidth={5} />
            <ellipse cx={85} cy={46} rx={72} ry={20} fill={GOLD} fillOpacity={0.25} stroke={GOLD} strokeWidth={5} />
            <text x={85} y={60} textAnchor="middle" fontSize={30} fill={GOLD} fontFamily={SERIF} fontWeight={700}>¥</text>
          </svg>
          <div style={{position: 'relative'}}>
            <div style={{fontFamily: SERIF, fontSize: 80, fontWeight: 700, color: CREAM}}>花出去的钱</div>
            <Strike frame={frame} start={40} width={470} />
          </div>
        </div>
        {/* row B: time */}
        <div style={{position: 'absolute', top: 950, left: 110, right: 110, display: 'flex', alignItems: 'center', gap: 44, opacity: (1 - sinkB * 0.3) * rowB, transform: `translateY(${sinkB * 18}px)`}}>
          <svg width={170} height={170} viewBox="0 0 170 170">
            <circle cx={85} cy={85} r={74} fill="none" stroke={CREAM} strokeWidth={5} />
            <g transform={`rotate(${handAngle} 85 85)`}>
              <line x1={85} y1={85} x2={85} y2={38} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
            </g>
            <line x1={85} y1={85} x2={122} y2={102} stroke={CREAM} strokeWidth={6} strokeLinecap="round" />
            <circle cx={85} cy={85} r={8} fill={CREAM} />
          </svg>
          <div style={{position: 'relative'}}>
            <div style={{fontFamily: SERIF, fontSize: 80, fontWeight: 700, color: CREAM}}>收不回来的时间</div>
            <Strike frame={frame} start={76} width={640} />
          </div>
        </div>
        {/* the crack */}
        <svg width={340} height={110} viewBox="0 0 340 110" style={{position: 'absolute', right: 92, bottom: 128}}>
          <ellipse cx={170} cy={62} rx={150} ry={30} fill="rgba(0,0,0,0.7)" />
          <g stroke="rgba(237,227,200,0.5)" strokeWidth={4} strokeLinecap="round">
            <line x1={60} y1={52} x2={22} y2={30} />
            <line x1={96} y1={76} x2={66} y2={98} />
            <line x1={248} y1={74} x2={282} y2={96} />
            <line x1={282} y1={50} x2={318} y2={32} />
          </g>
        </svg>
        {/* falling coin */}
        <div
          style={{
            position: 'absolute',
            right: 232,
            top: 760 + fall * 880,
            width: 68,
            height: 68,
            borderRadius: '50%',
            backgroundColor: GOLD,
            border: '4px solid #8A6D1C',
            color: INK,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: SERIF,
            fontSize: 38,
            fontWeight: 700,
            opacity: (1 - coinGone) * enter(frame, 48, 4),
            transform: `rotate(${fall * 300}deg) scale(${1 - coinGone * 0.5})`,
          }}
        >
          ¥
        </div>
        <Mascot mood="calm" size={235} armL={-38} armR={38} style={{position: 'absolute', left: '50%', marginLeft: -118, bottom: 110}} />
      </SceneWrap>
    </AbsoluteFill>
  );
};

// ---------- Scene 5: three ledger cards ----------
const Card: React.FC<{
  frame: number;
  start: number;
  top: number;
  icon: React.ReactNode;
  title: string;
  sub: string;
}> = ({frame, start, top, icon, title, sub}) => {
  const inn = enter(frame, start, 15);
  const strike = enter(frame, start + 38, 11);
  const sag = exitP(frame, start + 52, 20);
  // v4 micro-motion: cards never sit fully still (continuous subtle sway)
  const sway = Math.sin(frame * 0.05 + start * 0.7) * 1.6;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 120,
        width: 840,
        height: 196,
        backgroundColor: '#1F1811',
        border: '2px solid rgba(237,227,200,0.45)',
        display: 'flex',
        alignItems: 'center',
        gap: 36,
        padding: '0 44px',
        opacity: inn,
        transform: `translateX(${(1 - inn) * 480}px) translateY(${sway}px) rotate(${(1 - inn) * 2.5 + sag * 1.6}deg)`,
      }}
    >
      <div style={{flexShrink: 0}}>{icon}</div>
      <div style={{position: 'relative'}}>
        <div style={{fontFamily: SERIF, fontSize: 66, fontWeight: 700, color: CREAM, whiteSpace: 'nowrap'}}>{title}</div>
        <div style={{fontFamily: SANS, fontSize: 32, color: DIM, marginTop: 8}}>{sub}</div>
        <div
          style={{
            position: 'absolute',
            left: -8,
            top: 44,
            width: 600,
            height: 9,
            backgroundColor: GOLD,
            transform: `scaleX(${strike}) rotate(-1.6deg)`,
            transformOrigin: 'left center',
          }}
        />
      </div>
    </div>
  );
};

const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const head = enter(frame, 3, 12);
  const finale = pop(frame, 225, fps);
  const walk = enter(frame, 0, 26);
  const wobble = Math.sin(frame * 0.3) * 2.2;
  const queueIcon = (
    <svg width={110} height={110} viewBox="0 0 110 110">
      {[28, 58, 88].map((y, i) => (
        <g key={i} opacity={1 - i * 0.25}>
          <circle cx={38 + i * 14} cy={y - 12} r={10} fill="none" stroke={CREAM} strokeWidth={4.5} />
          <path d={`M${24 + i * 14} ${y + 22} Q${38 + i * 14} ${y + 2} ${52 + i * 14} ${y + 22}`} fill="none" stroke={CREAM} strokeWidth={4.5} />
        </g>
      ))}
    </svg>
  );
  const gymIcon = (
    <svg width={110} height={110} viewBox="0 0 110 110">
      <rect x={8} y={22} width={94} height={66} rx={9} fill="none" stroke={GOLD} strokeWidth={5} />
      <line x1={8} y1={44} x2={102} y2={44} stroke={GOLD} strokeWidth={5} />
      <line x1={22} y1={66} x2={58} y2={66} stroke={CREAM} strokeWidth={5} />
    </svg>
  );
  const bookIcon = (
    <svg width={110} height={110} viewBox="0 0 110 110">
      <path d="M55 16 Q32 4 12 12 L12 92 Q32 84 55 96 Q78 84 98 92 L98 12 Q78 4 55 16 Z" fill="none" stroke={CREAM} strokeWidth={5} />
      <line x1={55} y1={16} x2={55} y2={96} stroke={CREAM} strokeWidth={4} />
      {[30, 52, 74].map((y) => (
        <circle key={y} cx={84} cy={y} r={3.5} fill={DIM} />
      ))}
    </svg>
  );
  return (
    <SceneWrap>
      <BigText size={76} style={{position: 'absolute', top: 268, width: '100%', textAlign: 'center', opacity: head}}>
        这几笔，你眼熟吗？
      </BigText>
      <Card frame={frame} start={15} top={470} icon={queueIcon} title="排队 · 40分钟" sub="排到了，又舍不得走" />
      <Card frame={frame} start={85} top={730} icon={gymIcon} title="健身卡 · ¥2000" sub="办完，一次没去过" />
      <Card frame={frame} start={155} top={990} icon={bookIcon} title="吃灰的书 · ¥68" sub="买回来，就没翻过" />
      <div
        style={{
          position: 'absolute',
          top: 1400,
          width: '100%',
          textAlign: 'center',
          fontFamily: SERIF,
          fontSize: 96,
          fontWeight: 700,
          color: GOLD,
          opacity: finale > 0 ? 1 : 0,
          transform: `scale(${0.7 + 0.3 * finale})`,
        }}
      >
        越舍不得，越往里搭！
      </div>
      <Mascot
        mood="tired"
        size={205}
        prop="book"
        bobAmp={1.5}
        style={{position: 'absolute', left: 30 + walk * 70, bottom: 84, transform: `rotate(${wobble}deg)`}}
      />
    </SceneWrap>
  );
};

// ---------- Scene 6: split-screen gag ----------
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const head = enter(frame, 3, 12);
  const divider = enter(frame, 10, 14);
  const leftIn = pop(frame, 18, fps);
  const rightIn = pop(frame, 48, fps);
  const hangIn = pop(frame, 56, fps);
  const q = pop(frame, 100, fps);
  // left mascot tumble: one full roll frames 24-60, then settles tilted
  const rollP = interpolate(frame, [24, 60], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const rollDeg = rollP * -360 + (frame > 60 ? Math.sin(frame * 0.2) * 2 : 0);
  const rollY = frame >= 24 && frame <= 60 ? -Math.abs(Math.sin(rollP * Math.PI * 2)) * 46 : 0;
  const paperSpin = frame * 1.6;
  // right mascot stride
  const strideX = Math.sin(frame * 0.11) * 15;
  const swingArm = -38 + Math.sin(frame * 0.3) * 24;
  const sparkle = 0.55 + Math.sin(frame * 0.3) * 0.45;
  return (
    <SceneWrap>
      <BigText size={90} style={{position: 'absolute', top: 272, width: '100%', textAlign: 'center', opacity: head}}>
        聪明人，只问一句
      </BigText>
      {/* divider */}
      <div style={{position: 'absolute', left: 539, top: 500, height: 760, borderLeft: `3px dashed rgba(237,227,200,0.4)`, opacity: divider}} />
      {/* LEFT: 死磕的人 */}
      <div style={{position: 'absolute', left: 0, top: 512, width: 520, textAlign: 'center', fontFamily: SANS, fontSize: 40, color: DIM, letterSpacing: 6, opacity: leftIn > 0 ? 1 : 0}}>
        死磕的人
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 592,
          width: 520,
          textAlign: 'center',
          fontFamily: SERIF,
          fontSize: 96,
          fontWeight: 700,
          color: CREAM,
          opacity: leftIn > 0 ? 1 : 0,
          transform: `scale(${0.6 + 0.4 * leftIn})`,
        }}
      >
        还在往里搭
      </div>
      {/* tumbling mascot + fluttering bad-ledger papers */}
      <div style={{position: 'absolute', left: 138, top: 880, opacity: leftIn > 0 ? 1 : 0, transform: `translateY(${rollY}px) rotate(${rollDeg}deg)`}}>
        <Mascot mood="tired" size={215} armL={118} armR={-118} bobAmp={0} />
      </div>
      {[
        {x: 96, y: 842, r: paperSpin, w: 62, h: 80},
        {x: 392, y: 896, r: -paperSpin * 0.8, w: 54, h: 70},
        {x: 330, y: 806, r: paperSpin * 0.6, w: 48, h: 62},
      ].map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: p.y + Math.sin(frame * 0.15 + i * 2) * 10,
            width: p.w,
            height: p.h,
            border: '3px solid rgba(237,227,200,0.65)',
            backgroundColor: 'rgba(237,227,200,0.08)',
            opacity: leftIn > 0 ? 0.9 : 0,
            transform: `rotate(${p.r}deg)`,
          }}
        >
          <div style={{borderTop: '3px solid rgba(237,227,200,0.4)', margin: '16px 8px 0'}} />
          <div style={{borderTop: '3px solid rgba(237,227,200,0.4)', margin: '12px 8px 0'}} />
        </div>
      ))}
      {/* pile of bad ledgers at his feet */}
      <div style={{position: 'absolute', left: 150, top: 1168, opacity: leftIn}}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: i * 16,
              top: -i * 17,
              width: 190,
              height: 30,
              border: '3px solid rgba(237,227,200,0.55)',
              backgroundColor: '#1F1811',
              transform: `rotate(${(i - 1) * 6}deg)`,
            }}
          />
        ))}
      </div>
      {/* RIGHT: 会止损的人 */}
      <div style={{position: 'absolute', left: 560, top: 512, width: 520, textAlign: 'center', fontFamily: SANS, fontSize: 40, color: DIM, letterSpacing: 6, opacity: rightIn > 0 ? 1 : 0}}>
        会止损的人
      </div>
      <div
        style={{
          position: 'absolute',
          left: 560,
          top: 592,
          width: 520,
          textAlign: 'center',
          fontFamily: SERIF,
          fontSize: 74,
          fontWeight: 700,
          color: CREAM,
          opacity: rightIn > 0 ? 1 : 0,
          transform: `translateY(${(1 - rightIn) * 20}px)`,
        }}
      >
        这一手，
      </div>
      <div
        style={{
          position: 'absolute',
          left: 560,
          top: 700,
          width: 520,
          textAlign: 'center',
          fontFamily: SERIF,
          fontSize: 158,
          fontWeight: 700,
          color: GOLD,
          opacity: hangIn > 0 ? 1 : 0,
          transform: `scale(${0.55 + 0.45 * hangIn})`,
        }}
      >
        夯爆了
      </div>
      {/* striding mascot with the closed ledger */}
      <div style={{position: 'absolute', left: 700 + strideX, top: 930, opacity: rightIn > 0 ? 1 : 0}}>
        <Mascot mood="happy" size={215} prop="book" armR={frame > 48 ? swingArm : -20} armL={18} bobAmp={5} />
      </div>
      {/* sparkles */}
      {[
        {x: 662, y: 950},
        {x: 972, y: 1030},
      ].map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: p.y,
            fontFamily: SERIF,
            fontSize: 54,
            color: GOLD,
            opacity: (rightIn > 0 ? 1 : 0) * sparkle,
            transform: `rotate(${Math.sin(frame * 0.2 + i * 1.7) * 16}deg) scale(${0.85 + sparkle * 0.3})`,
          }}
        >
          +
        </div>
      ))}
      {/* the one question */}
      <div
        style={{
          position: 'absolute',
          top: 1440,
          width: '100%',
          textAlign: 'center',
          fontFamily: SERIF,
          fontSize: 138,
          fontWeight: 700,
          color: GOLD,
          opacity: q > 0 ? 1 : 0,
          transform: `scale(${0.65 + 0.35 * q})`,
        }}
      >
        继续，值吗？
      </div>
    </SceneWrap>
  );
};

// ---------- Scene 7: the line + 爱你老己 bubble ----------
const Scene7: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const head = enter(frame, 4, 13);
  const punch = pop(frame, 88, fps);
  const bubble = pop(frame, 140, fps);
  const bubbleWobble = Math.sin(frame * 0.18) * 2.4;
  return (
    <SceneWrap push>
      <BigText size={104} style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', opacity: head, lineHeight: 1.4}}>
        已经付出的，
        <br />
        就让它过去
      </BigText>
      <div
        style={{
          position: 'absolute',
          top: 700,
          width: '100%',
          textAlign: 'center',
          fontFamily: SERIF,
          fontSize: 118,
          fontWeight: 700,
          color: GOLD,
          opacity: punch > 0 ? 1 : 0,
          transform: `scale(${0.65 + 0.35 * punch})`,
        }}
      >
        止损，不是认输！
      </div>
      {/* mascot, pleased with himself */}
      <Mascot mood="happy" size={255} armL={-30} armR={-128} style={{position: 'absolute', left: 96, bottom: 110}} />
      {/* 爱你老己 bubble */}
      <div
        style={{
          position: 'absolute',
          left: 356,
          bottom: 486,
          opacity: bubble > 0 ? 1 : 0,
          transform: `scale(${0.5 + 0.5 * bubble}) rotate(${-4 + bubbleWobble}deg)`,
          transformOrigin: 'left bottom',
        }}
      >
        <div
          style={{
            backgroundColor: CREAM,
            color: INK,
            fontFamily: SERIF,
            fontSize: 58,
            fontWeight: 700,
            padding: '20px 38px',
            borderRadius: 40,
            whiteSpace: 'nowrap',
          }}
        >
          爱你老己
        </div>
        <div
          style={{
            position: 'absolute',
            left: 34,
            bottom: -13,
            width: 30,
            height: 30,
            backgroundColor: CREAM,
            transform: 'rotate(45deg)',
          }}
        />
      </div>
    </SceneWrap>
  );
};

// ---------- Scene 8: closing the ledger (stamp) ----------
const Scene8Stamp: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sheet = enter(frame, 2, 14);
  const slamAt = 44;
  const stampS = spring({frame: frame - slamAt, fps, config: {damping: 13, stiffness: 260, mass: 0.9}});
  const shake = frame >= slamAt && frame < slamAt + 12 ? Math.sin((frame - slamAt) * 2.6) * 9 * (1 - (frame - slamAt) / 12) : 0;
  const armSwing = interpolate(frame, [slamAt - 14, slamAt], [-158, -96], clamp);
  const items: Array<[string, string]> = [
    ['电影票', '¥40'],
    ['健身卡', '¥2000'],
    ['吃灰的书', '¥68'],
  ];
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      {/* closing sheet */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          right: 110,
          top: 470,
          height: 640,
          backgroundColor: '#1F1811',
          border: '2px solid rgba(237,227,200,0.4)',
          padding: '56px 60px',
          opacity: sheet,
          backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 90px, rgba(237,227,200,0.12) 90px, rgba(237,227,200,0.12) 92px)',
        }}
      >
        <div style={{fontFamily: SANS, fontSize: 32, color: DIM, letterSpacing: 6, marginBottom: 30}}>本 笔 结 账</div>
        {items.map(([n, p], i) => {
          const rowIn = enter(frame, 8 + i * 7, 9);
          return (
            <div key={n} style={{position: 'relative', display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontSize: 46, color: 'rgba(237,227,200,0.75)', padding: '20px 0', opacity: rowIn}}>
              <span>{n}</span>
              <span>{p}</span>
              <div style={{position: 'absolute', left: -6, right: -6, top: '54%', height: 7, backgroundColor: 'rgba(237,227,200,0.6)', transform: `scaleX(${rowIn}) rotate(-1.2deg)`, transformOrigin: 'left center'}} />
            </div>
          );
        })}
        {/* the stamp — the ONLY red in the film */}
        <div
          style={{
            position: 'absolute',
            right: 56,
            bottom: 44,
            border: `7px solid ${RED}`,
            borderRadius: 10,
            color: RED,
            fontFamily: SERIF,
            fontSize: 128,
            fontWeight: 700,
            padding: '16px 30px',
            letterSpacing: 8,
            opacity: frame >= slamAt ? 1 : 0,
            transform: `rotate(-11deg) scale(${2.3 - 1.3 * stampS})`,
            backgroundColor: 'rgba(200,57,47,0.06)',
          }}
        >
          划掉
        </div>
      </div>
      <Mascot mood="determined" size={235} prop="stamp" armR={armSwing} armL={14} style={{position: 'absolute', left: 58, bottom: 84}} />
    </AbsoluteFill>
  );
};

// ---------- Scene 9: comment hook ----------
const Scene9Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const l1 = enter(frame, 4, 12);
  const l2 = pop(frame, 18, fps);
  const pill = settle(frame, 46, fps);
  const waveAmp = interpolate(frame, [0, 108, 126], [1, 1, 0], clamp);
  const wave = -152 + Math.sin(frame * 0.32) * 20 * waveAmp;
  const pulse = 1 + Math.sin(frame * 0.16) * 0.018;
  const foot = enter(frame, 66, 14);
  // meta tag: ONLY in the final frames of the film (and on the cover)
  const tagIn = enter(frame, durationInFrames - 16, 10);
  return (
    <SceneWrap>
      <div style={{position: 'absolute', top: 430, width: '100%', textAlign: 'center', fontFamily: SERIF, fontSize: 98, fontWeight: 700, color: CREAM, opacity: l1, transform: `translateY(${(1 - l1) * 26}px)`}}>
        你账本里，
      </div>
      <div
        style={{
          position: 'absolute',
          top: 590,
          width: '100%',
          textAlign: 'center',
          fontFamily: SERIF,
          fontSize: 122,
          fontWeight: 700,
          color: GOLD,
          opacity: l2 > 0 ? 1 : 0,
          transform: `scale(${0.7 + 0.3 * l2})`,
        }}
      >
        最想划掉哪一笔？
      </div>
      <div
        style={{
          position: 'absolute',
          top: 830,
          left: '50%',
          transform: `translateX(-50%) scale(${pulse * (0.9 + 0.1 * pill)})`,
          opacity: pill,
          border: `4px solid ${GOLD}`,
          borderRadius: 999,
          padding: '26px 58px',
          fontFamily: SERIF,
          fontSize: 62,
          fontWeight: 700,
          color: GOLD,
          whiteSpace: 'nowrap',
        }}
      >
        评论区告诉我！
      </div>
      <Mascot mood="happy" size={265} armR={wave} armL={14} style={{position: 'absolute', left: '50%', marginLeft: -166, top: 1120}} />
      <div style={{position: 'absolute', bottom: 110, width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 30, color: DIM, letterSpacing: 4, opacity: foot}}>
        《人间账本》 · 第壹笔 · 完
      </div>
      <div
        style={{
          position: 'absolute',
          right: 54,
          bottom: 52,
          fontFamily: SANS,
          fontSize: 29,
          color: 'rgba(201,162,39,0.75)',
          letterSpacing: 3,
          opacity: tagIn,
        }}
      >
        纯AI手搓
      </div>
    </SceneWrap>
  );
};

// ---------- audio layout ----------
const SFX: Array<{frame: number; src: string; volume: number}> = (() => {
  const s = (i: number) => data.scenes[i].startFrame;
  return [
    {frame: s(0) + 2, src: 'sfx/swipe.wav', volume: 0.32},
    {frame: s(0) + 31, src: 'sfx/pop.wav', volume: 0.5},
    {frame: s(1) + 9, src: 'sfx/pop.wav', volume: 0.5},
    {frame: s(1) + 23, src: 'sfx/coin.wav', volume: 0.55},
    {frame: s(2) + 1, src: 'sfx/swipe.wav', volume: 0.32},
    {frame: s(2) + 46, src: 'sfx/pop.wav', volume: 0.5},
    {frame: s(3) + 41, src: 'sfx/strike.wav', volume: 0.45},
    {frame: s(3) + 66, src: 'sfx/gudong.wav', volume: 0.85},
    {frame: s(3) + 77, src: 'sfx/strike.wav', volume: 0.45},
    {frame: s(4) + 54, src: 'sfx/strike.wav', volume: 0.45},
    {frame: s(4) + 124, src: 'sfx/strike.wav', volume: 0.45},
    {frame: s(4) + 194, src: 'sfx/strike.wav', volume: 0.45},
    {frame: s(4) + 226, src: 'sfx/pop.wav', volume: 0.55},
    {frame: s(5) + 20, src: 'sfx/swipe.wav', volume: 0.3},
    {frame: s(5) + 50, src: 'sfx/pop.wav', volume: 0.55},
    {frame: s(5) + 101, src: 'sfx/pop.wav', volume: 0.55},
    {frame: s(6) + 89, src: 'sfx/pop.wav', volume: 0.55},
    {frame: s(6) + 141, src: 'sfx/pop.wav', volume: 0.4},
    {frame: s(7) + 44, src: 'sfx/stamp.wav', volume: 0.9},
    {frame: s(8) + 19, src: 'sfx/pop.wav', volume: 0.45},
  ];
})();

const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8Stamp, Scene9Hook];

export const Video4: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <Audio src={staticFile('bgm.wav')} volume={0.13} loop />
      {SFX.map((fx, i) => (
        <Sequence key={i} from={fx.frame} durationInFrames={30} layout="none">
          <Audio src={staticFile(fx.src)} volume={fx.volume} />
        </Sequence>
      ))}
      {data.scenes.map((sc, i) => {
        const SceneComp = SCENES[i];
        return (
          <Sequence key={sc.id} from={sc.startFrame} durationInFrames={sc.durationFrames}>
            <SceneComp />
          </Sequence>
        );
      })}
      {/* voice: separate sequences so each line can J-cut 5 frames ahead of its scene cut */}
      {data.scenes.map((sc) =>
        sc.audio ? (
          <Sequence key={`voice${sc.id}`} from={sc.startFrame + sc.voiceOffset} durationInFrames={sc.voiceFrames + 2} layout="none">
            <Audio src={staticFile(sc.audio)} />
          </Sequence>
        ) : null,
      )}
      <Header />
    </AbsoluteFill>
  );
};
