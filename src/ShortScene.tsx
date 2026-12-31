import React from 'react';
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const C = {
  bg: '#0B1020',
  panel: '#141C36',
  cyan: '#38BDF8',
  amber: '#F59E0B',
  coral: '#FB7185',
  emerald: '#34D399',
  white: '#F8FAFC',
  muted: '#94A3B8',
};

const FONT = "Montserrat, Inter, 'Helvetica Neue', Arial, 'Liberation Sans', sans-serif";

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Clamped linear tween from `from` to `to` between frames `start` and `end`. */
const ramp = (frame: number, start: number, end: number, from = 0, to = 1): number =>
  interpolate(frame, [start, end], [from, to], CLAMP);

/** Deterministic pseudo-random value in [0, 1) for a given seed. */
const rand = (seed: number): number => {
  const x = Math.sin(seed * 12.9898 + 4.1414) * 43758.5453;
  return x - Math.floor(x);
};

const usePop = (delay: number, damping = 11): number => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, stiffness: 150, mass: 0.8}});
};

const Canvas: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

const PopLine: React.FC<{
  text: string;
  top: number;
  size: number;
  delay: number;
  color?: string;
}> = ({text, top, size, delay, color = C.white}) => {
  const frame = useCurrentFrame();
  const pop = usePop(delay);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 40,
        right: 40,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.1,
        color,
        opacity: ramp(frame, delay, delay + 6),
        transform: `translateY(${(1 - pop) * 60}px) scale(${0.6 + 0.4 * pop})`,
        textShadow: '0 8px 0 rgba(2,6,23,0.65), 0 0 34px rgba(2,6,23,0.9)',
      }}
    >
      {text}
    </div>
  );
};

/* ------------------------------ Background ------------------------------ */

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  // Everything here repeats every 900 frames so the video loops cleanly.
  const t = (frame / 900) * Math.PI * 2;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${25 + Math.sin(t) * 10}% 22%, rgba(56,189,248,0.20), transparent 42%),
            radial-gradient(circle at ${80 + Math.cos(t) * 8}% 62%, rgba(251,113,133,0.13), transparent 40%),
            radial-gradient(circle at 40% ${88 + Math.sin(t * 2) * 4}%, rgba(52,211,153,0.11), transparent 38%)`,
        }}
      />
      <Canvas>
        {new Array(90).fill(0).map((_, i) => (
          <circle
            key={i}
            cx={rand(i + 1) * 1080}
            cy={rand(i + 101) * 1920}
            r={1 + rand(i + 201) * 2.8}
            fill={C.white}
            opacity={0.2 + 0.5 * (0.5 + 0.5 * Math.sin(t * (6 + (i % 9)) + i))}
          />
        ))}
      </Canvas>
    </AbsoluteFill>
  );
};

/* -------------------------------- Planet -------------------------------- */

const PERIOD = 560;

const CONTINENTS = [
  'M20,-120 C70,-160 150,-140 140,-95 C132,-60 100,-70 95,-35 C90,0 55,-5 45,-40 C35,-75 -10,-90 20,-120 Z',
  'M110,10 C150,-5 195,20 180,55 C168,80 150,85 145,120 C138,160 112,150 110,110 C108,75 75,25 110,10 Z',
  'M250,-70 C300,-115 390,-90 385,-45 C380,-15 340,-25 330,10 C360,35 345,95 305,100 C270,104 275,50 255,30 C230,5 220,-40 250,-70 Z',
  'M420,60 C460,35 515,55 505,90 C495,125 440,130 415,105 C400,90 402,72 420,60 Z',
  'M430,-135 C465,-160 520,-140 505,-115 C490,-92 440,-100 430,-135 Z',
];

const CRATERS = [
  [40, -90, 34],
  [130, 40, 52],
  [70, 120, 20],
  [230, -20, 26],
  [300, -110, 30],
  [340, 70, 40],
  [440, -50, 56],
  [500, 100, 24],
  [200, 140, 28],
];

const Planet: React.FC<{
  id: string;
  cx: number;
  cy: number;
  r: number;
  spin: number;
  barren?: number;
}> = ({id, cx, cy, r, spin, barren = 0}) => {
  const offset = (((spin * 1.6) % PERIOD) + PERIOD) % PERIOD;
  const copies = [-1, 0, 1];
  const wipeY = -200 + 400 * barren;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${r / 200})`}>
      <defs>
        <clipPath id={`${id}-sphere`}>
          <circle r={200} />
        </clipPath>
        <clipPath id={`${id}-wipe`}>
          <rect x={-210} y={-210} width={420} height={Math.max(0, wipeY + 210) * (barren > 0 ? 1 : 0)} />
        </clipPath>
        <radialGradient id={`${id}-glow`}>
          <stop offset="68%" stopColor={barren > 0.5 ? C.amber : C.cyan} stopOpacity={0.55} />
          <stop offset="100%" stopColor={barren > 0.5 ? C.amber : C.cyan} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-shade`} cx="32%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.25} />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="100%" stopColor="#020617" stopOpacity={0.75} />
        </radialGradient>
      </defs>
      <circle r={290} fill={`url(#${id}-glow)`} />
      <g clipPath={`url(#${id}-sphere)`}>
        {barren < 1 ? (
          <g>
            <circle r={200} fill="#1D6FD1" />
            {copies.map((k) => (
              <g key={k} transform={`translate(${-200 - offset + k * PERIOD} 0)`}>
                {CONTINENTS.map((d) => (
                  <path key={d} d={d} fill={C.emerald} stroke="#0F9F6E" strokeWidth={7} />
                ))}
              </g>
            ))}
            {copies.map((k) => (
              <g key={k} transform={`translate(${-200 - offset * 1.0 + k * PERIOD + 90} 0)`} fill="#FFFFFF" opacity={0.7}>
                <rect x={0} y={-62} width={130} height={20} rx={10} />
                <rect x={45} y={-46} width={120} height={20} rx={10} />
                <rect x={260} y={55} width={160} height={22} rx={11} />
                <rect x={300} y={-150} width={100} height={18} rx={9} />
              </g>
            ))}
          </g>
        ) : null}
        {barren > 0 ? (
          <g clipPath={`url(#${id}-wipe)`}>
            <circle r={200} fill="#A8765A" />
            {copies.map((k) => (
              <g key={k} transform={`translate(${-200 - offset + k * PERIOD} 0)`}>
                {CONTINENTS.map((d) => (
                  <path key={d} d={d} fill="#7C5A4C" opacity={0.8} />
                ))}
                {CRATERS.map(([x, y, s]) => (
                  <g key={`${x}-${y}`}>
                    <ellipse cx={x} cy={y} rx={s} ry={s * 0.8} fill="#5B4038" />
                    <ellipse cx={x + s * 0.12} cy={y + s * 0.14} rx={s * 0.76} ry={s * 0.58} fill="#8A6557" />
                  </g>
                ))}
              </g>
            ))}
          </g>
        ) : null}
        {barren > 0 && barren < 1 ? (
          <rect x={-200} y={wipeY - 5} width={400} height={10} fill={C.amber} />
        ) : null}
        <circle r={200} fill={`url(#${id}-shade)`} />
      </g>
      <circle r={200} fill="none" stroke={barren > 0.5 ? '#D6A184' : '#7DD3FC'} strokeWidth={5} />
    </g>
  );
};

/* ------------------------------ Carbon tile ----------------------------- */

const TileFace: React.FC<{question?: boolean}> = ({question = false}) => (
  <g fontFamily={FONT} fontWeight={900}>
    <rect x={5} y={5} width={270} height={310} rx={30} fill={C.panel} stroke={C.cyan} strokeWidth={10} />
    <text x={34} y={66} fontSize={44} fill={C.amber}>
      6
    </text>
    <text x={140} y={212} fontSize={150} fill={C.white} textAnchor="middle">
      C
    </text>
    <text x={140} y={268} fontSize={34} fill={C.cyan} textAnchor="middle">
      {question ? 'Carbon?' : 'Carbon'}
    </text>
    {question ? (
      <text x={225} y={80} fontSize={70} fill={C.coral} textAnchor="middle">
        ?
      </text>
    ) : (
      <text x={140} y={300} fontSize={24} fill={C.muted} textAnchor="middle">
        12.011
      </text>
    )}
  </g>
);

const RIM: Array<[number, number]> = [
  [0, 0],
  [120, 0],
  [280, 0],
  [280, 130],
  [280, 320],
  [160, 320],
  [0, 320],
  [0, 190],
];

/* ------------------------------ Scene 1: Hook --------------------------- */

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const slide = usePop(34, 14);
  const burst = ramp(frame, 88, 126);
  const shake = frame > 68 && frame < 88 ? Math.sin(frame * 2.6) * ramp(frame, 68, 88, 2, 14) : 0;
  const tileX = 400 + (1 - slide) * 900 + shake;
  const tileY = 1280;
  const fadeOut = ramp(frame, 118, 130, 1, 0);

  return (
    <AbsoluteFill style={{opacity: fadeOut}}>
      <Canvas>
        <Planet id="hook" cx={540} cy={920} r={300 + Math.sin((frame / 45) * Math.PI) * 5} spin={frame} />
        <defs>
          {RIM.map((p, i) => {
            const q = RIM[(i + 1) % RIM.length];
            return (
              <clipPath key={i} id={`shard-${i}`}>
                <polygon points={`140,160 ${p[0]},${p[1]} ${q[0]},${q[1]}`} />
              </clipPath>
            );
          })}
        </defs>
        <g transform={`translate(${tileX} ${tileY})`}>
          {burst === 0 ? (
            <TileFace />
          ) : (
            RIM.map((p, i) => {
              const q = RIM[(i + 1) % RIM.length];
              const mx = (140 + p[0] + q[0]) / 3;
              const my = (160 + p[1] + q[1]) / 3;
              const dx = (mx - 140) * burst * 4;
              const dy = (my - 160) * burst * 2.5 + burst * burst * 420;
              const rot = (rand(i + 7) - 0.5) * 260 * burst;
              return (
                <g
                  key={i}
                  transform={`translate(${dx} ${dy}) rotate(${rot} ${mx} ${my})`}
                  opacity={ramp(frame, 104, 126, 1, 0)}
                >
                  <g clipPath={`url(#shard-${i})`}>
                    <TileFace />
                  </g>
                </g>
              );
            })
          )}
          <path
            d="M150,8 L120,90 L170,140 L125,210 L165,312 M170,140 L272,115 M125,210 L8,235"
            fill="none"
            stroke={C.coral}
            strokeWidth={9}
            strokeLinejoin="round"
            strokeDasharray={900}
            strokeDashoffset={ramp(frame, 68, 87, 900, 0)}
            opacity={frame >= 68 && frame < 90 ? 1 : 0}
          />
        </g>
      </Canvas>
      <PopLine text="WHAT IF EARTH" top={240} size={90} delay={0} />
      <PopLine text="HAD NO CARBON?" top={360} size={88} delay={8} color={C.cyan} />
    </AbsoluteFill>
  );
};

/* ------------------------ Scene 2: Life disappears ---------------------- */

const Atom: React.FC<{frame: number; scale: number}> = ({frame, scale}) => (
  <g transform={`scale(${scale})`}>
    {[
      {radius: 120, electrons: 2, speed: 0.07},
      {radius: 200, electrons: 4, speed: -0.045},
    ].map((ring) => (
      <g key={ring.radius}>
        <circle r={ring.radius} fill="none" stroke={C.cyan} strokeWidth={5} opacity={0.55} />
        {new Array(ring.electrons).fill(0).map((_, i) => {
          const a = frame * ring.speed + (i / ring.electrons) * Math.PI * 2;
          return (
            <g key={i} transform={`translate(${Math.cos(a) * ring.radius} ${Math.sin(a) * ring.radius})`}>
              <circle r={28} fill={C.cyan} opacity={0.25} />
              <circle r={15} fill={C.cyan} stroke={C.white} strokeWidth={4} />
            </g>
          );
        })}
      </g>
    ))}
    {/* 6 protons (coral) and 6 neutrons (grey) */}
    {new Array(12).fill(0).map((_, i) => {
      const inner = i < 3;
      const a = inner ? (i / 3) * Math.PI * 2 : ((i - 3) / 9) * Math.PI * 2;
      const d = inner ? 20 : 52;
      return (
        <circle
          key={i}
          cx={Math.cos(a) * d + Math.sin(frame * 0.2 + i) * 2}
          cy={Math.sin(a) * d + Math.cos(frame * 0.2 + i) * 2}
          r={27}
          fill={i % 2 === 0 ? C.coral : C.muted}
          stroke="#0B1020"
          strokeWidth={5}
        />
      );
    })}
  </g>
);

type IconKind = 'dna' | 'leaf' | 'human';

const Icon: React.FC<{kind: IconKind; frame: number; wire: number}> = ({kind, frame, wire}) => {
  const solid = 1 - wire * 0.92;
  const outline = {
    fill: 'none',
    stroke: C.muted,
    strokeWidth: 4,
    strokeDasharray: '10 10',
    opacity: wire,
  };

  if (kind === 'dna') {
    const strand = (shift: number) =>
      new Array(41)
        .fill(0)
        .map((_, i) => {
          const y = -135 + i * 6.75;
          const x = Math.sin(i * 0.23 + frame * 0.08 + shift) * 68;
          return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');
    return (
      <g>
        {new Array(9).fill(0).map((_, i) => {
          const step = 2 + i * 4.5;
          const y = -135 + step * 6.75;
          const x = Math.sin(step * 0.23 + frame * 0.08) * 68;
          return (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={-x}
              y2={y}
              stroke={i % 2 ? C.amber : C.emerald}
              strokeWidth={10}
              opacity={1 - wire}
            />
          );
        })}
        <path d={strand(0)} fill="none" stroke={C.cyan} strokeWidth={17} strokeLinecap="round" opacity={solid} />
        <path d={strand(Math.PI)} fill="none" stroke={C.coral} strokeWidth={17} strokeLinecap="round" opacity={solid} />
        <path d={strand(0)} {...outline} />
        <path d={strand(Math.PI)} {...outline} />
      </g>
    );
  }

  if (kind === 'leaf') {
    const shape = 'M0,-140 C110,-90 135,30 0,105 C-135,30 -110,-90 0,-140 Z';
    return (
      <g transform={`rotate(${Math.sin(frame * 0.07) * 6})`}>
        <path d={shape} fill={C.emerald} opacity={solid} />
        <path
          d="M0,140 L0,-95 M0,-35 L52,-72 M0,10 L-60,-35 M0,45 L58,5"
          fill="none"
          stroke="#065F46"
          strokeWidth={10}
          strokeLinecap="round"
          opacity={solid}
        />
        <path d={shape} {...outline} />
      </g>
    );
  }

  const body = 'M-82,135 L-82,20 C-82,-35 -45,-52 0,-52 C45,-52 82,-35 82,20 L82,135 Z';
  return (
    <g>
      <g fill={C.amber} opacity={solid}>
        <circle cy={-108} r={46} />
        <path d={body} />
      </g>
      <circle cy={-108} r={46} {...outline} />
      <path d={body} {...outline} />
    </g>
  );
};

const LIFE: Array<{kind: IconKind; x: number; appear: number; die: number}> = [
  {kind: 'dna', x: 220, appear: 32, die: 110},
  {kind: 'leaf', x: 540, appear: 48, die: 126},
  {kind: 'human', x: 860, appear: 64, die: 142},
];

const LifeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const atomPop = usePop(0, 12);
  const atomX = 540;
  const atomY = 500;
  const iconY = 1010;

  return (
    <AbsoluteFill style={{opacity: Math.min(ramp(frame, 0, 8), ramp(frame, 170, 180, 1, 0))}}>
      <Canvas>
        {LIFE.map((item) => {
          const snap = ramp(frame, item.die - 14, item.die);
          const startY = atomY + 70;
          const endY = iconY - 170;
          const midX = (atomX + item.x) / 2;
          const midY = (startY + endY) / 2;
          const reach = ramp(frame, item.appear, item.appear + 14);
          return (
            <g key={item.kind}>
              <g stroke={snap > 0 ? C.coral : C.cyan} strokeWidth={12} strokeLinecap="round" opacity={1 - snap * 0.85}>
                <line
                  x1={atomX}
                  y1={startY}
                  x2={atomX + (midX - atomX) * reach * (1 - snap * 0.6)}
                  y2={startY + (midY - startY) * reach * (1 - snap * 0.6)}
                />
                {reach === 1 ? (
                  <line
                    x1={item.x}
                    y1={endY}
                    x2={item.x + (midX - item.x) * (1 - snap * 0.6)}
                    y2={endY + (midY - endY) * (1 - snap * 0.6)}
                  />
                ) : null}
              </g>
              {snap > 0 && snap < 1
                ? new Array(8).fill(0).map((_, i) => {
                    const a = (i / 8) * Math.PI * 2;
                    return (
                      <circle
                        key={i}
                        cx={midX + Math.cos(a) * snap * 80}
                        cy={midY + Math.sin(a) * snap * 80}
                        r={9 * (1 - snap)}
                        fill={C.amber}
                      />
                    );
                  })
                : null}
            </g>
          );
        })}
        <g transform={`translate(${atomX} ${atomY})`} opacity={ramp(frame, 110, 160, 1, 0.3)}>
          <Atom frame={frame} scale={atomPop * ramp(frame, 24, 44, 1.1, 0.85)} />
        </g>
        {LIFE.map((item, n) => {
          const grow = spring({frame: frame - item.appear, fps, config: {damping: 13, stiffness: 120}});
          const wire = ramp(frame, item.die, item.die + 16);
          const x = atomX + (item.x - atomX) * grow;
          const y = atomY + (iconY - atomY) * grow;
          return (
            <g key={item.kind}>
              <g transform={`translate(${x} ${y}) scale(${grow})`}>
                <Icon kind={item.kind} frame={frame} wire={wire} />
              </g>
              {wire > 0
                ? new Array(30).fill(0).map((_, i) => {
                    const seed = n * 100 + i;
                    const age = ramp(frame, item.die + rand(seed) * 8, item.die + 34 + rand(seed) * 8);
                    return (
                      <circle
                        key={i}
                        cx={item.x + (rand(seed + 1) - 0.5) * 180 + (rand(seed + 2) - 0.5) * 140 * age}
                        cy={iconY + (rand(seed + 3) - 0.5) * 240 - age * 190}
                        r={3 + rand(seed + 4) * 7}
                        fill={C.muted}
                        opacity={age > 0 ? 1 - age : 0}
                      />
                    );
                  })
                : null}
            </g>
          );
        })}
      </Canvas>
      <PopLine text="NO DNA." top={1240} size={100} delay={112} color={C.cyan} />
      <PopLine text="NO PLANTS." top={1370} size={100} delay={128} color={C.emerald} />
      <PopLine text="NO YOU." top={1500} size={110} delay={144} color={C.coral} />
    </AbsoluteFill>
  );
};

/* ----------------------- Scene 3: Chemistry collapse -------------------- */

const Dust: React.FC<{seed: number; progress: number; x: number; y: number; color: string}> = ({
  seed,
  progress,
  x,
  y,
  color,
}) => (
  <g>
    {progress > 0 && progress < 1
      ? new Array(26).fill(0).map((_, i) => (
          <rect
            key={i}
            x={x + (rand(seed + i) - 0.5) * 220 + progress * (60 + rand(seed + i + 40) * 180)}
            y={y + (rand(seed + i + 80) - 0.5) * 190 - progress * rand(seed + i + 120) * 90}
            width={14 * (1 - progress) + 3}
            height={14 * (1 - progress) + 3}
            fill={color}
            opacity={1 - progress}
          />
        ))
      : null}
  </g>
);

const Card: React.FC<{
  top: number;
  delay: number;
  from: 1 | -1;
  accent: string;
  label: string;
  goneAt: number;
  children: React.ReactNode;
}> = ({top, delay, from, accent, label, goneAt, children}) => {
  const frame = useCurrentFrame();
  const slide = usePop(delay, 15);
  return (
    <g transform={`translate(${70 + (1 - slide) * 1100 * from} ${top})`}>
      <rect width={940} height={345} rx={40} fill={C.panel} stroke={accent} strokeWidth={6} />
      {children}
      <text x={470} y={318} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill={C.white}>
        {label}
      </text>
      <line
        x1={180}
        y1={304}
        x2={ramp(frame, goneAt, goneAt + 12, 180, 760)}
        y2={304}
        stroke={C.coral}
        strokeWidth={9}
        strokeLinecap="round"
        opacity={frame >= goneAt ? 1 : 0}
      />
    </g>
  );
};

const CollapseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const gems = ramp(frame, 52, 80);
  const fuel = ramp(frame, 78, 108);
  const freeze = ramp(frame, 108, 146);
  const mercury = ramp(frame, 108, 146, 200, 34);

  return (
    <AbsoluteFill style={{opacity: Math.min(ramp(frame, 0, 8), ramp(frame, 170, 180, 1, 0))}}>
      <Canvas>
        <Card top={190} delay={0} from={-1} accent={C.cyan} label="Diamonds & graphite" goneAt={54}>
          <g opacity={1 - gems}>
            <g transform={`translate(290 140) scale(${1 - gems * 0.35}) rotate(${Math.sin(frame * 0.08) * 5})`}>
              <polygon points="-55,-90 55,-90 105,-35 0,100 -105,-35" fill={C.cyan} stroke="#E0F2FE" strokeWidth={7} />
              <path
                d="M-105,-35 L105,-35 M-55,-90 L-35,-35 L0,100 L35,-35 L55,-90 M-35,-35 L0,-90 L35,-35"
                fill="none"
                stroke="#E0F2FE"
                strokeWidth={5}
              />
            </g>
            <g transform={`translate(650 140) scale(${1 - gems * 0.35})`} stroke={C.muted} strokeWidth={6}>
              {[-55, 15, 85].map((y) => (
                <g key={y} transform={`translate(0 ${y})`}>
                  <path d="M-150,0 L-100,-28 L-50,0 L0,-28 L50,0 L100,-28 L150,0" fill="none" />
                  {[-150, -100, -50, 0, 50, 100, 150].map((x, i) => (
                    <circle key={x} cx={x} cy={i % 2 ? -28 : 0} r={14} fill="#475569" />
                  ))}
                </g>
              ))}
            </g>
          </g>
          <Dust seed={300} progress={gems} x={290} y={140} color={C.cyan} />
          <Dust seed={500} progress={gems} x={650} y={140} color={C.muted} />
        </Card>

        <Card top={565} delay={14} from={1} accent={C.amber} label="Plastics & fuel" goneAt={80}>
          <g opacity={1 - fuel}>
            <g transform={`translate(290 ${145 + fuel * 50}) scale(${1 - fuel * 0.3} ${1 - fuel * 0.6})`}>
              <rect x={-25} y={-115} width={50} height={30} rx={6} fill={C.coral} />
              <path
                d="M-30,-85 L30,-85 C30,-55 65,-50 65,-15 L65,90 Q65,115 40,115 L-40,115 Q-65,115 -65,90 L-65,-15 C-65,-50 -30,-55 -30,-85 Z"
                fill="#7DD3FC"
                stroke={C.white}
                strokeWidth={7}
              />
              <rect x={-65} y={10} width={130} height={55} fill={C.emerald} />
            </g>
            <g transform={`translate(650 ${145 + fuel * 50}) scale(${1 - fuel * 0.3} ${1 - fuel * 0.6})`}>
              <path d="M-90,-75 L30,-75 L90,-30 L90,115 L-90,115 Z" fill={C.amber} stroke="#FDE68A" strokeWidth={7} />
              <rect x={-70} y={-112} width={85} height={26} rx={8} fill={C.amber} />
              <path d="M0,-30 C45,30 45,75 0,75 C-45,75 -45,30 0,-30 Z" fill="#78350F" />
            </g>
          </g>
          <Dust seed={700} progress={fuel} x={290} y={145} color="#7DD3FC" />
          <Dust seed={900} progress={fuel} x={650} y={145} color={C.amber} />
        </Card>

        <Card top={940} delay={28} from={-1} accent={C.emerald} label="Oceans & atmosphere" goneAt={112}>
          {[0, 1].map((layer) => (
            <path
              key={layer}
              d={new Array(29)
                .fill(0)
                .map((_, i) => {
                  const x = 45 + i * 25;
                  // Waves flatten out as the ocean freezes.
                  const wave = Math.sin(i * 0.8 + Math.min(frame, 146) * 0.16 + layer * 2) * 16 * (1 - freeze);
                  return `${i === 0 ? 'M' : 'L'}${x},${190 + layer * 36 + wave}`;
                })
                .join(' ')}
              fill="none"
              stroke={freeze > 0.5 ? '#E0F2FE' : C.cyan}
              strokeWidth={18}
              strokeLinecap="round"
              opacity={layer ? 0.55 : 1}
            />
          ))}
          <g
            transform={`translate(350 ${90 - freeze * 45}) scale(${1 - freeze * 0.5})`}
            opacity={1 - freeze}
            fontFamily={FONT}
            fontWeight={900}
            textAnchor="middle"
          >
            <path d="M-110,-10 L110,-10 M-110,14 L110,14" stroke={C.white} strokeWidth={10} />
            <circle cx={-125} r={50} fill={C.coral} />
            <circle cx={125} r={50} fill={C.coral} />
            <circle r={58} fill="#475569" />
            <text x={-125} y={17} fontSize={48} fill={C.white}>
              O
            </text>
            <text y={19} fontSize={54} fill={C.white}>
              C
            </text>
            <text x={125} y={17} fontSize={48} fill={C.white}>
              O
            </text>
          </g>
          <Dust seed={1100} progress={freeze} x={350} y={90} color={C.coral} />
          <g transform="translate(775 25)">
            <rect x={-28} y={0} width={56} height={225} rx={28} fill={C.bg} stroke={C.white} strokeWidth={6} />
            <circle cy={222} r={44} fill={freeze > 0.5 ? C.cyan : C.coral} stroke={C.white} strokeWidth={6} />
            <rect x={-13} y={214 - mercury} width={26} height={mercury} rx={13} fill={freeze > 0.5 ? C.cyan : C.coral} />
            {[45, 85, 125, 165].map((y) => (
              <line key={y} x1={40} y1={y} x2={66} y2={y} stroke={C.muted} strokeWidth={6} />
            ))}
          </g>
        </Card>

        {new Array(55).fill(0).map((_, i) => (
          <circle
            key={i}
            cx={rand(i + 1300) * 1080 + Math.sin(frame * 0.05 + i) * 25}
            cy={(rand(i + 1400) * 1920 + frame * (3 + rand(i + 1500) * 4)) % 1920}
            r={3 + rand(i + 1600) * 5}
            fill="#E0F2FE"
            opacity={freeze * 0.75}
          />
        ))}
      </Canvas>
      <AbsoluteFill
        style={{
          boxShadow: 'inset 0 0 170px 45px rgba(125,211,252,0.65)',
          opacity: freeze,
        }}
      />
      <PopLine text="NO DIAMONDS." top={1330} size={80} delay={56} color={C.cyan} />
      <PopLine text="NO FUEL." top={1435} size={80} delay={84} color={C.amber} />
      <PopLine text="FROZEN SKY." top={1540} size={80} delay={118} />
    </AbsoluteFill>
  );
};

/* -------------------------- Scene 4: The new Earth ---------------------- */

const OrbitRing: React.FC<{
  frame: number;
  rx: number;
  ry: number;
  tilt: number;
  color: string;
  front: boolean;
}> = ({frame, rx, ry, tilt, color, front}) => {
  const a = frame * 0.035 + tilt;
  const moonX = Math.cos(a) * rx;
  const moonY = Math.sin(a) * ry;
  const moonInFront = Math.sin(a) > 0;
  return (
    <g transform={`translate(540 860) rotate(${tilt})`}>
      <path
        d={`M ${-rx},0 A ${rx},${ry} 0 0 ${front ? 0 : 1} ${rx},0`}
        fill="none"
        stroke={color}
        strokeWidth={6}
        opacity={front ? 0.9 : 0.35}
      />
      {moonInFront === front ? <circle cx={moonX} cy={moonY} r={18} fill={color} /> : null}
    </g>
  );
};

const RINGS = [
  {rx: 440, ry: 110, tilt: -18, color: C.amber},
  {rx: 395, ry: 150, tilt: 24, color: C.coral},
];

const BarrenScene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = usePop(0, 14);
  const barren = ramp(frame, 24, 100);
  const ringsIn = ramp(frame, 70, 110);

  return (
    <AbsoluteFill style={{opacity: ramp(frame, 0, 8)}}>
      <Canvas>
        <g opacity={ringsIn}>
          {RINGS.map((ring) => (
            <OrbitRing key={ring.tilt} frame={frame} {...ring} front={false} />
          ))}
        </g>
        <Planet id="barren" cx={540} cy={860} r={310 * (0.7 + 0.3 * enter)} spin={frame * 0.8} barren={barren} />
        <g opacity={ringsIn}>
          {RINGS.map((ring) => (
            <OrbitRing key={ring.tilt} frame={frame} {...ring} front />
          ))}
        </g>
        {new Array(70).fill(0).map((_, i) => {
          const angle = rand(i + 2000) * Math.PI * 2 + frame * (0.003 + rand(i + 2100) * 0.008);
          const dist = 370 + rand(i + 2200) * 250;
          return (
            <circle
              key={i}
              cx={540 + Math.cos(angle) * dist}
              cy={860 + Math.sin(angle) * dist * 0.85}
              r={2 + rand(i + 2300) * 6}
              fill="#D6A184"
              opacity={barren * (0.3 + rand(i + 2400) * 0.6)}
            />
          );
        })}
      </Canvas>
      <PopLine text="JUST SILICON," top={1340} size={92} delay={92} color={C.amber} />
      <PopLine text="IRON & ROCK." top={1465} size={92} delay={104} />
    </AbsoluteFill>
  );
};

/* -------------------------- Scene 5: Outro / loop ----------------------- */

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const tile = usePop(30, 10);
  const cta = usePop(118, 12);
  const zoom = ramp(frame, 0, 48);
  const eased = zoom * zoom * (3 - 2 * zoom);
  const leave = ramp(frame, 172, 190, 1, 0);
  const loopIn = ramp(frame, 176, 199);
  const float = Math.sin(frame * 0.07) * 14;
  const pulse = 1 + Math.sin(frame * 0.18) * 0.035;

  return (
    <AbsoluteFill>
      <Canvas>
        <defs>
          <radialGradient id="tile-glow">
            <stop offset="0%" stopColor={C.cyan} stopOpacity={0.6} />
            <stop offset="100%" stopColor={C.cyan} stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* The barren planet falls away as the camera pushes into the sky. */}
        {frame < 48 ? (
          <g opacity={1 - eased}>
            <Planet id="leaving" cx={540} cy={860 + eased * 700} r={310 + eased * 500} spin={(210 + frame) * 0.8} barren={1} />
          </g>
        ) : null}
        {frame < 60
          ? new Array(50).fill(0).map((_, i) => {
              const a = rand(i + 2600) * Math.PI * 2;
              const d = 60 + rand(i + 2700) * 300 + eased * 900;
              const len = Math.sin(zoom * Math.PI) * 110;
              return (
                <line
                  key={i}
                  x1={540 + Math.cos(a) * d}
                  y1={900 + Math.sin(a) * d}
                  x2={540 + Math.cos(a) * (d + len)}
                  y2={900 + Math.sin(a) * (d + len)}
                  stroke={C.white}
                  strokeWidth={4}
                  strokeLinecap="round"
                  opacity={ramp(frame, 40, 60, 0.8, 0)}
                />
              );
            })
          : null}
        <g opacity={leave}>
          <g transform={`translate(540 ${600 + float}) scale(${tile * pulse * 1.3})`}>
            <circle r={300} fill="url(#tile-glow)" />
            <g transform={`rotate(${(1 - tile) * -120}) translate(-140 -160)`}>
              <TileFace question />
            </g>
          </g>
        </g>
        {/* Matches frame 0 of the hook, so the Short loops without a jump. */}
        <g opacity={loopIn}>
          <Planet id="loop" cx={540} cy={920} r={300 + Math.sin(((frame - 200) / 45) * Math.PI) * 5} spin={frame - 200} />
        </g>
      </Canvas>
      <AbsoluteFill style={{opacity: leave}}>
        <PopLine text="18% OF YOUR BODY..." top={960} size={68} delay={56} />
        <PopLine text="IS CARBON." top={1100} size={124} delay={84} color={C.amber} />
        <div
          style={{
            position: 'absolute',
            top: 1420,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: ramp(frame, 118, 126),
            transform: `scale(${(0.7 + 0.3 * cta) * pulse})`,
          }}
        >
          <div
            style={{
              padding: '30px 64px',
              borderRadius: 999,
              backgroundColor: C.coral,
              color: C.bg,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 46,
              whiteSpace: 'nowrap',
              boxShadow: '0 12px 0 #9F1239, 0 0 50px rgba(251,113,133,0.55)',
            }}
          >
            SUBSCRIBE FOR MORE
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* --------------------------------- Main --------------------------------- */

export const ShortScene: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: C.bg, overflow: 'hidden'}}>
      <Background />
      <Sequence from={0} durationInFrames={130}>
        <HookScene />
      </Sequence>
      <Sequence from={130} durationInFrames={180}>
        <LifeScene />
      </Sequence>
      <Sequence from={310} durationInFrames={180}>
        <CollapseScene />
      </Sequence>
      <Sequence from={490} durationInFrames={210}>
        <BarrenScene />
      </Sequence>
      <Sequence from={700} durationInFrames={200}>
        <OutroScene />
      </Sequence>
    </AbsoluteFill>
  );
};

