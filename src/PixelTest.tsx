import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import T from './pixelTiming.json';

// stage native space: 540x960, rendered x2 -> 1080x1920, camera scale on top
const CREAM = '#EDE3C8';
const GOLD = '#C9A227';
const GOLD_L = '#F5B942';
const SERIF = '"Noto Serif CJK SC","Noto Sans CJK SC",serif';
const SANS = '"Noto Sans CJK SC",sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const px = {imageRendering: 'pixelated'} as React.CSSProperties;

// character pose per frame (frame-by-frame sprite animation, no bone rotation)
const poseFor = (f: number): string => {
  if (f < 56) return `walk${Math.floor(f / 5) % 4}`;
  if (f < 62) return 'walk0';
  if (f < T.beat) return Math.floor(f / 15) % 2 === 0 ? 'sit' : 'sit_sway';
  if (f < T.l2a_end) return `scratch${[0, 1, 2, 1][Math.floor(f / 7) % 4]}`;
  if (f < T.l2b_start) return 'sit';
  return 'front';
};

export const PixelTest: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();

  // ---- camera: one continuous slow push-in, no cuts ----
  const cam = interpolate(f, [0, T.totalFrames], [1.02, 1.82], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  // ---- character anchor (bottom-center, stage coords) ----
  let ax: number, ay: number, cs: number;
  if (f < 56) {
    const t = interpolate(f, [0, 56], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
    ax = 270 + (318 - 270) * t;
    ay = 445 + (540 - 445) * t;
    cs = 0.55 + (0.93 - 0.55) * t;
  } else if (f < 62) {
    const t = (f - 56) / 6;
    ax = 318 + (340 - 318) * t;
    ay = 540 + (566 - 540) * t;
    cs = 0.93 + (1 - 0.93) * t;
  } else {
    ax = 340;
    ay = 566;
    cs = 1;
    // seated idle sway (continuous micro-motion, rule: nothing fully still)
    ax += Math.sin(f * 0.11) * 1.6;
    if (f >= T.beat && f < T.l2a_end) ax += Math.sin(f * 0.35) * 1.1; // nervous sway while scratching
    if (f >= T.l2b_start) ay += Math.sin(f * 0.09) * 1.5;
  }
  // seat-sit bounce dip
  const dip = interpolate(f, [60, 66, 73, 82], [0, 7, -2, 0], clamp);
  const seatSquash = interpolate(f, [60, 66, 73, 82], [1, 0.84, 1.05, 1], clamp);
  const pose = poseFor(f);

  // ---- coin: rolls out of pocket during late line 2A, stops in the aisle ----
  const coinT = interpolate(f, [T.coin_start, T.coin_stop], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const coinX = 330 + (288 - 330) * coinT;
  const coinY = 596 + (706 - 596) * coinT + Math.sin(coinT * Math.PI * 3) * -6 * (1 - coinT);
  const coinFrame = ['a', 'b', 'c', 'd'][Math.floor(f / 4) % 4];
  const glint = f > T.coin_stop && (f % 61 < 5 || (f + 30) % 83 < 4);

  // ---- ambience: screen flicker, neon pulse, dust motes in the beam ----
  const flicker = 0.05 + 0.045 * hash(f) + 0.02 * Math.sin(f * 0.7);
  const neon = f % 97 < 2 ? 0.45 : 0.8 + 0.2 * Math.sin(f * 0.3);
  const motes = useMemo(
    () =>
      Array.from({length: 16}, (_, i) => ({
        x: 150 + hash(i * 3 + 1) * 240,
        y0: hash(i * 7 + 2) * 620,
        sp: 0.25 + hash(i * 5 + 4) * 0.6,
        s: 2 + (i % 3),
        o: 0.14 + hash(i * 11) * 0.2,
      })),
    []
  );

  // ---- danmaku bubbles (inside stage, tied to the character beat) ----
  const bubble = (start: number, text: string, left: number, top: number, big = false) => {
    const s = spring({frame: f - start, fps, config: {damping: 13, stiffness: 220, mass: 0.7}});
    const out = interpolate(f, [T.l2a_end - 4, T.l2a_end + 6], [1, 0], clamp);
    if (f < start || out <= 0) return null;
    return (
      <div
        style={{
          position: 'absolute',
          left: left + Math.sin(f * 0.07 + start) * 4,
          top,
          transform: `scale(${s}) rotate(${start % 2 ? 1.5 : -1.5}deg)`,
          opacity: out,
          background: 'rgba(8,12,22,0.85)',
          border: `2px solid ${big ? '#e5484d' : GOLD}`,
          borderRadius: 999,
          color: big ? '#ffb3ab' : CREAM,
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: big ? 32 : 29,
          padding: '7px 18px',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    );
  };

  // ---- big serif titles (screen space, never pixelated) ----
  const titleOut = interpolate(f, [T.l1_end + 2, T.l1_end + 11], [1, 0], clamp);
  const pop2 = spring({frame: f - 48, fps, config: {damping: 12, stiffness: 200, mass: 0.8}});
  const popL = spring({frame: f - (T.l2b_start + 6), fps, config: {damping: 11, stiffness: 190, mass: 0.9}});
  const subIn = interpolate(f, [T.l2b_start + 42, T.l2b_start + 56], [0, 1], clamp);
  const floatY = Math.sin(f * 0.06) * 4;

  return (
    <AbsoluteFill style={{background: '#070d18', overflow: 'hidden'}}>
      <Audio src={staticFile('pixel/narration.wav')} />
      {/* ===== pixel stage with camera push =====
          outer wrapper: camera zoom about the character's canvas position (680,1040);
          inner div: base x2 placement of the 540x960 stage onto the 1080x1920 canvas */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${cam})`,
          transformOrigin: '680px 1040px',
        }}
      >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 540,
          height: 960,
          transform: 'scale(2)',
          transformOrigin: '0 0',
        }}
      >
        <Img src={staticFile('pixel/stage.png')} style={{width: 540, height: 960, ...px}} />
        {/* screen flicker */}
        <div
          style={{
            position: 'absolute',
            left: 92,
            top: 62,
            width: 356,
            height: 236,
            background: '#dfe9f5',
            opacity: flicker,
          }}
        />
        {/* neon pulse overlay */}
        <div
          style={{
            position: 'absolute',
            left: 488,
            top: 144,
            width: 24,
            height: 194,
            background: '#ff7a72',
            opacity: (neon - 0.8) * 0.9,
          }}
        />
        {/* dust motes drifting in the projector beam */}
        {motes.map((m, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: m.x + Math.sin(f * 0.05 + i) * 6,
              top: 300 + ((m.y0 + f * m.sp) % 620),
              width: m.s,
              height: m.s,
              background: '#cfe0ff',
              opacity: m.o,
            }}
          />
        ))}
        {/* hero seat (bounces when he sits) */}
        <Img
          src={staticFile('pixel/seat.png')}
          style={{
            position: 'absolute',
            left: 298,
            top: 484,
            width: 84,
            height: 72,
            transform: `scaleY(${seatSquash})`,
            transformOrigin: '50% 100%',
            ...px,
          }}
        />
        {/* the coin character */}
        <Img
          src={staticFile(`pixel/char_${pose}.png`)}
          style={{
            position: 'absolute',
            left: ax - 70,
            top: ay - 170 + dip,
            width: 140,
            height: 170,
            transform: `scale(${cs})`,
            transformOrigin: '50% 100%',
            ...px,
          }}
        />
        {/* rolled-away coin */}
        {f >= T.coin_start && (
          <Img
            src={staticFile(`pixel/coin_${coinFrame}.png`)}
            style={{
              position: 'absolute',
              left: coinX,
              top: coinY,
              width: 30,
              height: 30,
              ...px,
            }}
          />
        )}
        {glint && (
          <div
            style={{
              position: 'absolute',
              left: coinX + 8,
              top: coinY - 8,
              width: 14,
              height: 14,
              background: '#ffe9a8',
              clipPath: 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)',
              opacity: 0.9,
            }}
          />
        )}
        {bubble(T.beat + 2, '票都买了！', 96, 330)}
        {bubble(T.beat + 38, '不看完，血亏！', 198, 285, true)}
      </div>
      </div>

      {/* ===== clean vector serif titles ===== */}
      <div
        style={{
          position: 'absolute',
          top: 118 + floatY,
          width: '100%',
          textAlign: 'center',
          opacity: titleOut,
          fontFamily: SERIF,
        }}
      >
        <div
          style={{
            color: CREAM,
            fontSize: 60,
            fontWeight: 600,
            letterSpacing: 10,
            opacity: interpolate(f, [12, 24], [0, 1], clamp),
            textShadow: '0 4px 24px rgba(0,0,0,0.8)',
          }}
        >
          烂片看到一半
        </div>
        <div
          style={{
            color: GOLD_L,
            fontSize: 104,
            fontWeight: 900,
            letterSpacing: 6,
            marginTop: 26,
            transform: `scale(${pop2})`,
            textShadow: '0 6px 32px rgba(0,0,0,0.85)',
          }}
        >
          走，还是不走？
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 128 + floatY,
          width: '100%',
          textAlign: 'center',
          fontFamily: SERIF,
        }}
      >
        <div
          style={{
            color: GOLD_L,
            fontSize: 158,
            fontWeight: 900,
            letterSpacing: 10,
            transform: `scale(${popL})`,
            opacity: popL > 0 ? 1 : 0,
            textShadow: '0 8px 40px rgba(0,0,0,0.9), 0 0 64px rgba(245,185,66,0.35)',
          }}
        >
          来都来了
        </div>
        <div
          style={{
            color: CREAM,
            fontSize: 57,
            fontWeight: 600,
            letterSpacing: 8,
            marginTop: 30,
            opacity: subIn,
            textShadow: '0 4px 24px rgba(0,0,0,0.85)',
          }}
        >
          中国人最贵的一句话
        </div>
      </div>
    </AbsoluteFill>
  );
};
