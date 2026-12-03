import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {Video4} from './Video4';
import {Video5} from './Video5';
import {Video6} from './Video6';
import {PixelTest} from './PixelTest';
import data from './scenes.json';
import data4 from './scenes4.json';
import data5 from './scenes5.json';
import data6 from './scenes6.json';
import pixelTiming from './pixelTiming.json';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SunkCost"
        component={Video}
        durationInFrames={data.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SunkCostV4"
        component={Video4}
        durationInFrames={data4.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SunkCostV5"
        component={Video5}
        durationInFrames={data5.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SunkCostV6"
        component={Video6}
        durationInFrames={data6.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PixelTest"
        component={PixelTest}
        durationInFrames={pixelTiming.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
