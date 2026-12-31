import React from 'react';
import { Composition } from 'remotion';
import { ShortScene } from './ShortScene';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MyShort"
      component={ShortScene}
      durationInFrames={1400} // 5 seconds at 30fps (change as needed)
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

