import React from 'react';
import { Composition } from 'remotion';
import { YaqeenMotion, MotionProps } from './YaqeenMotion';

const defaultProps: MotionProps = {
  title: 'الصلاة', sheikh: 'أمجد سمير',
  audioUrl: 'https://hossamelramly3-gif.github.io/studio-audio/amjad_samir/amjad_samir_03.mp3',
  durationSec: 74, totalSec: 79, captions: [], scenes: [],
};

export const Root: React.FC = () => (
  <Composition
    id="YaqeenMotion"
    component={YaqeenMotion}
    width={720}
    height={1280}
    fps={30}
    durationInFrames={Math.round(defaultProps.totalSec * 30)}
    defaultProps={defaultProps}
    calculateMetadata={({ props }) => ({
      durationInFrames: Math.round(props.totalSec * 30),
    })}
  />
);
