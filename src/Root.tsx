import { ShortScene } from './ShortScene';

import React from 'react';
import { Composition } from 'remotion';
import { ShortScene } from './ShortScene';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ShortScene"
      component={ShortScene}
      durationInFrames={1440}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
