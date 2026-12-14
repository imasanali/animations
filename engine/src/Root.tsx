import React from 'react';
import {Composition} from 'remotion';
import {CastTest} from './CastTest';
import {RigTest} from './RigTest';
import {Ep01, EP01_FRAMES} from './ep01/Ep01';
import {Ep01Proto, EP01_PROTO_FRAMES} from './scenes/Ep01Proto';
export const Root: React.FC = () => (
  <>
    <Composition id="ep01" component={Ep01} durationInFrames={EP01_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep01-proto" component={Ep01Proto} durationInFrames={EP01_PROTO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="cast" component={CastTest} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="rigtest" component={RigTest} durationInFrames={1} fps={30} width={1080} height={2100} />
  </>
);
