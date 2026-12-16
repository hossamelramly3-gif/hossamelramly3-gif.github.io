import React, { useEffect } from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, useCurrentFrame, useVideoConfig, delayRender, continueRender, staticFile } from 'remotion';
import {
  Background, Figure, Mushaf, Counter, Calendar, Silhouettes,
  Headline, Panel, CaptionPill, SheikhChip, LogoWatermark, EndCard,
} from './components';

const fontFamily = 'Cairo';
let fontLoaded = false;
const loadCairo = async () => {
  if (fontLoaded) return;
  const faces: Array<[string, string]> = [
    ['Cairo-Regular.ttf', '400'], ['Cairo-SemiBold.ttf', '600'],
    ['Cairo-Bold.ttf', '700'], ['Cairo-Bold.ttf', '800'],
  ];
  for (const [file, weight] of faces) {
    const face = new FontFace('Cairo', `url(${staticFile(file)})`, { weight });
    await face.load();
    document.fonts.add(face);
  }
  fontLoaded = true;
};

export type Caption = { s: number; e: number; t: string };
export type Scene = { start: number; end: number; kind: string; headline: string; sub: string };
export type MotionProps = {
  title: string; sheikh: string; audioUrl: string;
  durationSec: number; totalSec: number;
  captions: Caption[]; scenes: Scene[];
};

const SceneView: React.FC<{ scene: Scene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const dur = scene.end - scene.start;
  const fadeOut = interpolate(frame, [dur * fps - 10, dur * fps], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  let body: React.ReactNode = null;
  if (scene.kind === 'intro') {
    body = (<>
      <Headline text={scene.headline} y={280} size={84} />
      <Figure groundY={1010} scale={1.05} />
    </>);
  } else if (scene.kind === 'mushaf') {
    const flip = (t % 1.1) / 1.1;
    body = (<>
      <Headline text={scene.headline} sub={scene.sub} y={280} />
      <Mushaf cy={720} flip={flip} />
    </>);
  } else if (scene.kind === 'calendar') {
    body = (<>
      <Headline text={scene.headline} sub={scene.sub} y={280} />
      <Calendar progress={Math.min(1, Math.max(0, (t - 0.8) / Math.max(1, dur - 1.6)))} />
    </>);
  } else if (scene.kind === 'counter') {
    body = (<>
      <Counter filled={3} pop={2} />
      <Headline text={scene.headline} sub={scene.sub} y={330} />
      <Figure groundY={1030} scale={0.95} />
    </>);
  } else if (scene.kind === 'silhouettes') {
    body = (<>
      <Headline text={scene.headline} sub={scene.sub} y={280} />
      <Silhouettes />
    </>);
  } else if (scene.kind === 'panel') {
    body = (<>
      <Headline text={scene.headline} y={300} />
      <Panel text={scene.sub || scene.headline} />
      <Figure groundY={1040} scale={0.9} />
    </>);
  } else {
    body = (<>
      <Headline text={scene.headline} sub={scene.sub} y={280} />
      <Figure groundY={1010} scale={1.05} />
    </>);
  }
  return <AbsoluteFill style={{ opacity: fadeOut }}>{body}</AbsoluteFill>;
};

export const YaqeenMotion: React.FC<MotionProps> = (props) => {
  const [handle] = React.useState(() => delayRender('load Cairo'));
  useEffect(() => {
    loadCairo().then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cap = props.captions.find((c) => t >= c.s && t < c.e);
  const inEnd = t >= props.durationSec;
  return (
    <AbsoluteFill style={{ fontFamily, backgroundColor: '#0A1A38' }}>
      <Background />
      <Audio src={props.audioUrl} />
      {props.scenes.map((sc, i) => (
        <Sequence key={i} from={Math.round(sc.start * fps)} durationInFrames={Math.max(1, Math.round((sc.end - sc.start) * fps))}>
          <SceneView scene={sc} />
        </Sequence>
      ))}
      <Sequence from={Math.round(props.durationSec * fps)}>
        <EndCard sheikh={props.sheikh} />
      </Sequence>
      {!inEnd && cap ? <CaptionPill text={cap.t} /> : null}
      {!inEnd ? <SheikhChip name={props.sheikh} /> : null}
      {!inEnd ? <LogoWatermark /> : null}
    </AbsoluteFill>
  );
};
