import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const ShortScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({ frame, fps, config: { damping: 12 } });
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#111827',
        justifyContent: 'center',
        alignItems: 'center',
        color: '#F9FAFB',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          fontSize: 96,
          fontWeight: 800,
          textAlign: 'center',
          padding: 40,
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        Rendered on GitHub
      </div>
    </AbsoluteFill>
  );
};

