imp
import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const CYAN = '#38BDF8';
const RED = '#FB7185';
const PURPLE = '#A855F7';
const WHITE = '#F8FAFC';
const DARK = '#080817';

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const lerp = (
  frame: number,
  input: number[],
  output: number[]
) => interpolate(frame, input, output, clamp);

const pulse = (frame: number, period = 30) =>
  Math.pow((1 + Math.cos((frame % period) / period * Math.PI * 2)) / 2, 5);

const glow = (color: string, blur: number) =>
  `0 0 ${blur}px ${color}, 0 0 ${blur * 2}px ${color}`;

const seeded = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Caption: React.FC<{
  text: string;
  frame: number;
  start: number;
  color?: string;
  punch?: boolean;
}> = ({ text, frame, start, color = CYAN, punch = false }) => {
  const local = frame - start;
  const words = text.split(' ');
  const active = Math.floor(local / 12) % words.length;
  const scale = spring({
    frame: Math.max(0, local),
    fps: 30,
    config: { damping: 12, stiffness: 150 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        top: 0,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 270,
          width: '91%',
          textAlign: 'center',
          fontFamily: 'Arial Black, Arial, sans-serif',
          fontWeight: 1000,
          fontSize: 69,
          lineHeight: 1.12,
          letterSpacing: -2,
          textTransform: 'uppercase',
          transform: `scale(${punch ? 1 + scale * 0.08 : 1})`,
          filter: 'drop-shadow(0 7px 5px rgba(0,0,0,.9))',
        }}
      >
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            style={{
              display: 'inline-block',
              marginRight: 13,
              color: active === i ? color : WHITE,
              textShadow:
                active === i
                  ? glow(color, 13)
                  : '3px 4px 0 #17172A',
              transform: active === i ? 'scale(1.09)' : 'scale(1)',
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Background: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = Math.sin(frame / 80) * 35;

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse at 50% 38%, #39205e 0%, #15132f 40%, #050711 100%)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 1100,
          height: 1100,
          left: -10,
          top: -440 + drift,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(168,85,247,.23), transparent 68%)',
        }}
      />

      {Array.from({ length: 75 }, (_, i) => {
        const x = seeded(i + 1) * 1080;
        const y = seeded(i + 100) * 1200;
        const size = 2 + seeded(i + 200) * 5;

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: i % 3 === 0 ? CYAN : WHITE,
              opacity: 0.25 + seeded(i + 300) * 0.6,
              boxShadow: `0 0 10px ${CYAN}`,
            }}
          />
        );
      })}

      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          left: 90,
          top: 100,
          borderRadius: '50%',
          border: '2px solid rgba(168,85,247,.15)',
          boxShadow: 'inset 0 0 100px rgba(168,85,247,.1)',
          transform: `rotate(${frame * 0.08}deg)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Floor: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: '-35%',
        width: '170%',
        height: 850,
        background:
          'linear-gradient(180deg,#29263E,#11111F 65%,#070711)',
        clipPath: 'polygon(15% 0,85% 0,100% 100%,0 100%)',
        overflow: 'hidden',
        borderTop: '4px solid rgba(168,85,247,.5)',
      }}
    >
      {Array.from({ length: 15 }, (_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: i * i * 3.1,
            left: 0,
            width: '100%',
            height: 2,
            background: 'rgba(190,190,220,.12)',
            transform: `translateX(${Math.sin(frame / 100 + i) * 20}px)`,
          }}
        />
      ))}

      {Array.from({ length: 11 }, (_, i) => (
        <div
          key={`v-${i}`}
          style={{
            position: 'absolute',
            top: 0,
            left: `${i * 10}%`,
            height: '100%',
            width: 2,
            background: 'rgba(190,190,220,.13)',
            transform: `rotate(${(i - 5) * 8}deg)`,
          }}
        />
      ))}

      {Array.from({ length: 35 }, (_, i) => {
        const x = seeded(i + 500) * 100;
        const y = seeded(i + 600) * 100;

        return (
          <div
            key={`crack-${i}`}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              width: 30 + seeded(i + 700) * 100,
              height: 2,
              background: 'rgba(230,220,255,.23)',
              transform: `rotate(${seeded(i + 800) * 180}deg)`,
            }}
          />
        );
      })}
    </div>
  );
};

const Aura: React.FC<{
  frame: number;
  color: string;
  radius?: number;
  intensity?: number;
}> = ({ frame, color, radius = 160, intensity = 1 }) => {
  const beat = pulse(frame, 30);

  return (
    <div
      style={{
        position: 'absolute',
        width: radius * 2,
        height: radius * 2,
        left: '50%',
        top: '50%',
        marginLeft: -radius,
        marginTop: -radius,
        borderRadius: '50%',
        border: `${3 + beat * 5}px solid ${color}`,
        boxShadow: `0 0 ${25 + beat * 35}px ${color}, inset 0 0 40px ${color}`,
        opacity: intensity * (0.65 + beat * 0.35),
        transform: `scale(${0.85 + beat * 0.2}) rotate(${frame * 1.4}deg)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 18,
          borderRadius: '50%',
          border: `2px dashed ${color}`,
          transform: `rotate(${-frame * 2}deg)`,
        }}
      />
    </div>
  );
};

const Character: React.FC<{
  frame: number;
  type: 'hero' | 'friend' | 'giant';
  x: number;
  scale?: number;
  walking?: boolean;
  auraColor?: string;
  facing?: number;
}> = ({
  frame,
  type,
  x,
  scale = 1,
  walking = false,
  auraColor,
  facing = 1,
}) => {
  const step = walking ? Math.sin(frame * 0.35) * 18 : 0;
  const giant = type === 'giant';
  const friend = type === 'friend';
  const bodyColor = giant ? '#33204E' : friend ? '#F59E0B' : '#101827';
  const eyeColor = giant ? RED : CYAN;
  const width = giant ? 210 : 115;
  const height = giant ? 680 : 380;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        bottom: giant ? 370 : 140,
        width,
        height,
        transform: `translateX(-50%) scale(${scale}) scaleX(${facing})`,
        transformOrigin: 'bottom center',
        filter: giant
          ? `drop-shadow(0 0 25px ${PURPLE})`
          : 'drop-shadow(0 12px 12px rgba(0,0,0,.7))',
      }}
    >
      {auraColor && (
        <Aura
          frame={frame}
          color={auraColor}
          radius={giant ? 185 : 100}
        />
      )}

      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: height * 0.55,
          transform: 'translateX(-50%)',
          width: giant ? 165 : 95,
          height: giant ? 160 : 100,
          borderRadius: giant ? '35%' : '25%',
          background:
            'linear-gradient(135deg,#D8D9E2,#7C8297 55%,#34394D)',
          border: '5px solid #11111F',
          boxShadow: `inset -12px -10px 0 rgba(0,0,0,.25), 0 0 15px ${eyeColor}`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '48%',
            left: '19%',
            width: 16,
            height: 9,
            background: eyeColor,
            boxShadow: glow(eyeColor, 13),
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '48%',
            right: '19%',
            width: 16,
            height: 9,
            background: eyeColor,
            boxShadow: glow(eyeColor, 13),
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            left: '35%',
            width: '30%',
            height: 3,
            background: '#161623',
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: height * 0.22,
          left: '50%',
          transform: 'translateX(-50%)',
          width: giant ? 180 : 120,
          height: giant ? 280 : 165,
          borderRadius: 12,
          background: `linear-gradient(100deg,#080B19,${bodyColor},#596079)`,
          border: '5px solid #090914',
          boxShadow: `inset 0 0 25px ${giant ? PURPLE : CYAN}`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: '12%',
          width: giant ? 80 : 48,
          height: giant ? 180 : 125,
          borderRadius: 10,
          background: 'linear-gradient(90deg,#101322,#69738A)',
          border: '4px solid #090914',
          transform: `rotate(${step}deg)`,
          transformOrigin: 'top center',
        }}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 0,
          right: '12%',
          width: giant ? 80 : 48,
          height: giant ? 180 : 125,
          borderRadius: 10,
          background: 'linear-gradient(90deg,#101322,#69738A)',
          border: '4px solid #090914',
          transform: `rotate(${-step}deg)`,
          transformOrigin: 'top center',
        }}
      />

      <div
        style={{
          position: 'absolute',
          bottom: giant ? -10 : -5,
          left: '3%',
          width: giant ? 100 : 65,
          height: giant ? 40 : 27,
          borderRadius: 8,
          background: '#05060C',
          border: '3px solid #34344C',
        }}
      />
    </div>
  );
};

const Lightning: React.FC<{ frame: number }> = ({ frame }) => (
  <svg
    width="1080"
    height="1100"
    viewBox="0 0 1080 1100"
    style={{ position: 'absolute', top: 0, left: 0, opacity: 0.65 }}
  >
    {Array.from({ length: 8 }, (_, i) => {
      const x = seeded(i + 900) * 1000;
      const y = seeded(i + 950) * 300;
      return (
        <polyline
          key={i}
          points={`${x},${y} ${x - 50},${y + 130} ${x + 40},${y + 220} ${x - 20},${y + 350}`}
          fill="none"
          stroke={i % 2 ? CYAN : PURPLE}
          strokeWidth={3 + (frame % 15 === 0 ? 3 : 0)}
          opacity={0.5 + pulse(frame + i * 5) * 0.5}
          filter="drop-shadow(0 0 12px #A855F7)"
        />
      );
    })}
  </svg>
);

const Debris: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {Array.from({ length: 35 }, (_, i) => {
      const phase = (frame * (1 + seeded(i + 1000)) + i * 41) % 180;
      const x = seeded(i + 1100) * 1080;
      const y = 900 - phase * 5;
      const size = 10 + seeded(i + 1200) * 25;

      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: size,
            height: size,
            background: i % 2 ? PURPLE : CYAN,
            border: '2px solid rgba(255,255,255,.5)',
            opacity: phase > 130 ? 0 : 0.7,
            transform: `rotate(${frame * 4 + i * 30}deg) skew(10deg)`,
            boxShadow: `0 0 12px ${i % 2 ? PURPLE : CYAN}`,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

const Shockwave: React.FC<{
  frame: number;
  start: number;
  color: string;
}> = ({ frame, start, color }) => {
  const local = frame - start;
  if (local < 0 || local > 45) return null;

  const size = lerp(local, [0, 45], [80, 1100]);

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '70%',
        width: size,
        height: size * 0.3,
        marginLeft: -size / 2,
        marginTop: -size * 0.15,
        borderRadius: '50%',
        border: `${Math.max(2, 12 - local / 5)}px solid ${color}`,
        boxShadow: glow(color, 30),
        opacity: lerp(local, [0, 45], [1, 0]),
      }}
    />
  );
};

const Town: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <div
      style={{
        position: 'absolute',
        bottom: 700,
        width: '100%',
        height: 500,
        background:
          'linear-gradient(180deg,transparent,#17162B 40%,#242038)',
      }}
    />
    {Array.from({ length: 9 }, (_, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          bottom: 700,
          left: i * 135 - 40,
          width: 120,
          height: 180 + seeded(i + 1400) * 170,
          background:
            'linear-gradient(90deg,#111322,#36314C,#131426)',
          border: '4px solid #080A16',
          boxShadow: `0 0 35px rgba(168,85,247,.15)`,
        }}
      />
    ))}
    <Character frame={frame} type="giant" x={180} scale={1.1} auraColor={PURPLE} />
    <Character frame={frame} type="giant" x={900} scale={1.1} auraColor={RED} />
    <Character frame={frame} type="hero" x={540} scale={0.9} walking auraColor={CYAN} />
    <Floor frame={frame} />
  </>
);

const SceneOne: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <Town frame={frame} />
    <Caption
      text="IN THIS TOWN, EVERYONE KNEELS..."
      frame={frame}
      start={0}
      color={PURPLE}
    />
  </>
);

const SceneTwo: React.FC<{ frame: number }> = ({ frame }) => {
  const zoom = lerp(frame, [180, 230, 300, 420], [1, 1.12, 1.08, 1]);

  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <Town frame={frame} />
      <Character
        frame={frame}
        type="friend"
        x={780}
        scale={0.85}
        walking={frame > 300}
        auraColor={CYAN}
      />
      <Shockwave frame={frame} start={190} color={PURPLE} />
      <Debris frame={frame} />
      <Caption
        text="EXCEPT ME. KEEP WALKING."
        frame={frame}
        start={180}
        color={CYAN}
        punch
      />
    </AbsoluteFill>
  );
};

const SceneThree: React.FC<{ frame: number }> = ({ frame }) => {
  const zoom = lerp(frame, [420, 500, 650, 750], [1, 1.18, 1.06, 1]);
  const rotation = lerp(frame, [420, 750], [0, 360]);

  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <Background frame={frame} />
      <Lightning frame={frame} />
      <div
        style={{
          position: 'absolute',
          left: 200,
          top: 250,
          width: 680,
          height: 680,
          borderRadius: '50%',
          background:
            'radial-gradient(circle,#311D65 0%,#15153B 35%,transparent 70%)',
          border: '3px solid rgba(168,85,247,.45)',
          boxShadow: '0 0 90px #A855F7',
          transform: `rotate(${rotation}deg)`,
        }}
      />
      <Floor frame={frame} />
      <Character
        frame={frame}
        type="hero"
        x={420}
        scale={1.15}
        walking
        auraColor={CYAN}
      />
      <Character
        frame={frame}
        type="friend"
        x={660}
        scale={1.1}
        walking
        auraColor={PURPLE}
      />
      <Aura frame={frame} color={CYAN} radius={330} intensity={0.35} />
      <Aura frame={frame} color={PURPLE} radius={400} intensity={0.25} />
    </AbsoluteFill>
  );
};

const SceneFour: React.FC<{ frame: number }> = ({ frame }) => {
  const impact = frame >= 850 && frame <= 900;
  const shake = impact
    ? Math.sin(frame * 2.8) * 12
    : Math.sin(frame / 10) * 2;
  const zoom = lerp(frame, [750, 830, 900, 1080], [1, 1.15, 1.08, 1]);

  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${shake}px) scale(${zoom})`,
      }}
    >
      <Background frame={frame} />
      <Floor frame={frame} />
      <Character
        frame={frame}
        type="giant"
        x={540}
        scale={1.45}
        auraColor={RED}
      />
      <Character
        frame={frame}
        type="hero"
        x={540}
        scale={1.05}
        walking={false}
        auraColor={CYAN}
      />
      <Aura frame={frame} color={RED} radius={400} intensity={0.5} />
      <Shockwave frame={frame} start={850} color={RED} />
      <Caption
        text={frame < 940 ? 'I SAID KNEEL.' : 'YOU FIRST.'}
        frame={frame}
        start={frame < 940 ? 750 : 940}
        color={frame < 940 ? RED : CYAN}
        punch
      />
      {impact && (
        <AbsoluteFill
          style={{
            background: WHITE,
            opacity: lerp(frame, [850, 851, 853, 855], [0, 0.8, 0.35, 0]),
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const SceneFive: React.FC<{ frame: number }> = ({ frame }) => {
  const local = frame - 1080;
  const topDown = lerp(local, [0, 100, 220], [0, 1, 1]);
  const scale = lerp(local, [0, 100, 240, 360], [1.2, 0.85, 0.65, 0.65]);

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Background frame={frame} />
      <Floor frame={frame} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${scale}) rotate(${topDown * 180}deg)`,
          transformOrigin: 'center center',
        }}
      >
        {Array.from({ length: 7 }, (_, i) => (
          <Character
            key={i}
            frame={frame + i * 7}
            type="giant"
            x={120 + i * 140}
            scale={0.65}
            walking
            auraColor={i % 2 ? RED : PURPLE}
          />
        ))}

        <Character
          frame={frame}
          type="hero"
          x={460}
          scale={1.1}
          walking
          auraColor={CYAN}
        />
        <Character
          frame={frame}
          type="friend"
          x={620}
          scale={1.1}
          walking
          auraColor={CYAN}
        />
      </div>

      <Debris frame={frame} />

      {Array.from({ length: 4 }, (_, i) => (
        <Shockwave
          key={i}
          frame={frame}
          start={1080 + i * 30}
          color={i % 2 ? CYAN : RED}
        />
      ))}

      {local < 100 && (
        <AbsoluteFill
          style={{
            background: WHITE,
            opacity: local % 15 < 2 ? 0.8 : 0,
          }}
        />
      )}

      <Caption
        text="AURA: UNLIMITED."
        frame={frame}
        start={1320}
        color={CYAN}
        punch
      />
    </AbsoluteFill>
  );
};

export const ShortScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const bass = pulse(frame, 30);
  const flash = frame % 30 < 2 ? 0.13 : 0;
  const globalShake = Math.sin(frame * 0.7) * bass * 3;

  return (
    <AbsoluteFill
      style={{
        width,
        height,
        backgroundColor: DARK,
        overflow: 'hidden',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <AbsoluteFill
        style={{
          transform: `translate(${globalShake}px,${-globalShake}px)`,
        }}
      >
        <Sequence from={0} durationInFrames={180}>
          <SceneOne frame={frame} />
        </Sequence>

        <Sequence from={180} durationInFrames={240}>
          <SceneTwo frame={frame} />
        </Sequence>

        <Sequence from={420} durationInFrames={330}>
          <SceneThree frame={frame} />
        </Sequence>

        <Sequence from={750} durationInFrames={330}>
          <SceneFour frame={frame} />
        </Sequence>

        <Sequence from={1080} durationInFrames={360}>
          <SceneFive frame={frame} />
        </Sequence>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.55) 100%)',
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill
        style={{
          backgroundColor: WHITE,
          opacity: flash,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 75,
          left: 40,
          right: 40,
          height: 5,
          background: 'rgba(255,255,255,.15)',
          borderRadius: 20,
        }}
      >
        <div
          style={{
            width: `${(frame / 1440) * 100}%`,
            height: '100%',
            background: `linear-gradient(90deg,${CYAN},${PURPLE},${RED})`,
            borderRadius: 20,
            boxShadow: glow(CYAN, 8),
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

