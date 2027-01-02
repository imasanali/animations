import React from 'react';
import {Composition} from 'remotion';
import {CastTest} from './CastTest';
import {RigTest} from './RigTest';
import {WalkTest} from './WalkTest';
import {ThumbV, ThumbH, ThumbV2, ThumbH2} from './Thumbs';
import {Banner, AvatarFace, AvatarMono} from './Branding';
import {Ep02, EP02_FRAMES} from './ep02/Ep02';
import {Ep01, EP01_FRAMES} from './ep01/Ep01';
import {Ep01Proto, EP01_PROTO_FRAMES} from './scenes/Ep01Proto';
import {Ep03A, Ep03B, EP03A_FRAMES, EP03B_FRAMES} from './ep03/Ep03';
import {Ep04A, Ep04B, EP04A_FRAMES, EP04B_FRAMES} from './ep04/Ep04';
import {PreviewOtherLife, ThumbPreviewV, ThumbPreviewH} from './Preview';
import {LongCard, LongHookText, LongOutro} from './LongCards';
import {ThumbEp5aV, ThumbEp5aH, ThumbEp5bV, ThumbEp5bH} from './ThumbsEp5';
import {Ep05A, Ep05B, EP05A_FRAMES, EP05B_FRAMES} from './ep05/Ep05';
import {ThumbEp6aV, ThumbEp6aH, ThumbEp6bV, ThumbEp6bH} from './ThumbsEp6';
import {ThumbEp7V, ThumbEp7H} from './ThumbsEp7';
import {ThumbEp8V, ThumbEp8H} from './ThumbsEp8';
import {Ep08, EP08_FRAMES} from './ep08/Ep08';
import {Ep09, EP09_FRAMES} from './ep09/Ep09';
import {Ep10, EP10_FRAMES} from './ep10/Ep10';
import {ThumbEp10V, ThumbEp10H} from './ThumbsEp10';
import {ThumbEp9V, ThumbEp9H} from './ThumbsEp9';
import {Cast8Lineup} from './ep08/Lineup8';
import {TownsfolkLineup} from './ep07/Lineup';
import {Ep07A, Ep07B, Ep07C, EP07A_FRAMES, EP07B_FRAMES, EP07_FRAMES} from './ep07/Ep07';
import {Ep06A, Ep06B, EP06A_FRAMES, EP06B_FRAMES} from './ep06/Ep06';
import {ThumbEp4aV, ThumbEp4aH, ThumbEp4bV, ThumbEp4bH} from './ThumbsEp4';
import {ThumbEp3aV, ThumbEp3aH, ThumbEp3bV, ThumbEp3bH} from './ThumbsEp3';
import {Appeal, APPEAL_FRAMES, ThumbAppealV, ThumbAppealH} from './Appeal';
export const Root: React.FC = () => (
  <>
    <Composition id="ep01" component={Ep01} durationInFrames={EP01_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep02" component={Ep02} durationInFrames={EP02_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep03a" component={Ep03A} durationInFrames={EP03A_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep03b" component={Ep03B} durationInFrames={EP03B_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep05a" component={Ep05A} durationInFrames={EP05A_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep05b" component={Ep05B} durationInFrames={EP05B_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep06a" component={Ep06A} durationInFrames={EP06A_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep06b" component={Ep06B} durationInFrames={EP06B_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep07a" component={Ep07A} durationInFrames={EP07A_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep07b" component={Ep07B} durationInFrames={EP07B_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep08" component={Ep08} durationInFrames={EP08_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep09" component={Ep09} durationInFrames={EP09_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep10" component={Ep10} durationInFrames={EP10_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="cast8-lineup" component={Cast8Lineup} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="tf-lineup" component={TownsfolkLineup} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="ep07" component={Ep07C} durationInFrames={EP07_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep04a" component={Ep04A} durationInFrames={EP04A_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ep04b" component={Ep04B} durationInFrames={EP04B_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="preview-otherlife" component={PreviewOtherLife} durationInFrames={380} fps={30} width={1080} height={1920} />
    <Composition id="thumb-preview-v" component={ThumbPreviewV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-preview-h" component={ThumbPreviewH} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="long-card" component={LongCard} durationInFrames={66} fps={30} width={1080} height={1920} defaultProps={{label: 'EPISODE 1', sub: ''}} />
    <Composition id="long-hook-text" component={LongHookText} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="long-outro" component={LongOutro} durationInFrames={180} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep5a-v" component={ThumbEp5aV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep5a-h" component={ThumbEp5aH} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep5b-v" component={ThumbEp5bV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep8-v" component={ThumbEp8V} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep8-h" component={ThumbEp8H} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep9-v" component={ThumbEp9V} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep9-h" component={ThumbEp9H} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep10-v" component={ThumbEp10V} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep10-h" component={ThumbEp10H} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep7-v" component={ThumbEp7V} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep7-h" component={ThumbEp7H} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep6a-v" component={ThumbEp6aV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep6a-h" component={ThumbEp6aH} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep6b-v" component={ThumbEp6bV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep6b-h" component={ThumbEp6bH} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep5b-h" component={ThumbEp5bH} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep4a-v" component={ThumbEp4aV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep4a-h" component={ThumbEp4aH} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep4b-v" component={ThumbEp4bV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep4b-h" component={ThumbEp4bH} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep3a-v" component={ThumbEp3aV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep3a-h" component={ThumbEp3aH} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-ep3b-v" component={ThumbEp3bV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-ep3b-h" component={ThumbEp3bH} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="appeal" component={Appeal} durationInFrames={APPEAL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="thumb-appeal-v" component={ThumbAppealV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-appeal-h" component={ThumbAppealH} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="ep01-proto" component={Ep01Proto} durationInFrames={EP01_PROTO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="cast" component={CastTest} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="rigtest" component={RigTest} durationInFrames={1} fps={30} width={1080} height={2100} />
    <Composition id="walktest" component={WalkTest} durationInFrames={1} fps={30} width={1300} height={2050} />
    <Composition id="banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="avatar-face" component={AvatarFace} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="avatar-mono" component={AvatarMono} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="thumb-v" component={ThumbV} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-v2" component={ThumbV2} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="thumb-h2" component={ThumbH2} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="thumb-h" component={ThumbH} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
