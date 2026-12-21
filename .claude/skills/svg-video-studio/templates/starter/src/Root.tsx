import React from 'react';
import {Composition} from 'remotion';
import './kit/fonts';
import {ScienceDemo} from './demos/ScienceDemo';
import {StoryDemo} from './demos/StoryDemo';
import {CharacterDemo} from './demos/CharacterDemo';
import science from './demos/science.timings.json';

// Every composition is 1080x1920 (9:16 Shorts), 30 fps. Duration comes from the timings file
// (which comes from the real voice-over length) or from the scene's own timeline.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ScienceDemo" component={ScienceDemo} durationInFrames={Math.round(science.total * science.fps)}
                 fps={science.fps} width={1080} height={1920} defaultProps={{guides: false}} />
    <Composition id="StoryDemo" component={StoryDemo} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{guides: false}} />
    <Composition id="CharacterDemo" component={CharacterDemo} durationInFrames={120} fps={30} width={1080} height={1920} defaultProps={{guides: false}} />
  </>
);
