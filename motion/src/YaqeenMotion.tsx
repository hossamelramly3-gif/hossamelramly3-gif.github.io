import React, { useEffect } from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, useCurrentFrame, useVideoConfig, delayRender, continueRender, staticFile } from 'remotion';
import {
  Background, Figure, Mushaf, Counter, Calendar, Silhouettes,
  Headline, Panel, CaptionPill, SheikhChip, LogoWatermark, EndCard,
  Beads, Clock, Heart, Rays, Balance, QuestionMark, PathScene, BigNumber,
  HeadlineAnim,
} from './components';
import { themeOf } from './themes';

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
export type Scene = { start: number; end: number; kind: string; headline: string; sub: string; anim?: HeadlineAnim };
export type MotionProps = {
  title: string; sheikh: string; audioUrl: string;
  durationSec: number; totalSec: number;
  captions: Caption[]; scenes: Scene[]; theme?: string;
};

const SceneView: React.FC<{ scene: Scene; themeName?: string }> = ({ scene, themeName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = themeOf(themeName);
  const t = frame / fps;
  const dur = scene.end - scene.start;
  const fadeOut = interpolate(frame, [dur * fps - 10, dur * fps], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const H = (y = 250, size = 56) => (
    <Headline text={scene.headline} sub={scene.sub} y={y} size={size} theme={theme} anim={scene.anim || 'rise'} />
  );
  let body: React.ReactNode = null;
  switch (scene.kind) {
    case 'intro':
      body = (<>{H(280, 84)}<Figure groundY={1010} scale={1.05} theme={theme} /></>);
      break;
    case 'mushaf': {
      const flip = (t % 1.1) / 1.1;
      body = (<>{H()}<Mushaf cy={760} flip={flip} theme={theme} /></>);
      break;
    }
    case 'calendar':
      body = (<>{H()}<Calendar progress={Math.min(1, Math.max(0, (t - 0.8) / Math.max(1, dur - 1.6)))} theme={theme} /></>);
      break;
    case 'counter':
      body = (<><Counter filled={3} pop={2} theme={theme} />{H(330)}<Figure groundY={1030} scale={0.95} theme={theme} /></>);
      break;
    case 'number':
      body = (<>{H()}<BigNumber text={`${scene.headline} ${scene.sub}`} theme={theme} /></>);
      break;
    case 'beads':
      body = (<>{H()}<Beads theme={theme} /></>);
      break;
    case 'clock':
      body = (<>{H()}<Clock theme={theme} /></>);
      break;
    case 'heart':
      body = (<>{H()}<Heart theme={theme} /></>);
      break;
    case 'light':
      body = (<>{H()}<Rays theme={theme} /></>);
      break;
    case 'balance':
      body = (<>{H()}<Balance theme={theme} /></>);
      break;
    case 'question':
      body = (<>{H()}<QuestionMark theme={theme} /></>);
      break;
    case 'path':
      body = (<>{H()}<PathScene theme={theme} /></>);
      break;
    case 'silhouettes':
      body = (<>{H()}<Silhouettes theme={theme} /></>);
      break;
    case 'quote':
      body = (<><Headline text={scene.headline} y={280} theme={theme} anim={scene.anim || 'rise'} />{scene.sub ? <Panel text={scene.sub} theme={theme} quote /> : <Figure groundY={1030} scale={1.0} theme={theme} />}</>);
      break;
    case 'dua':
    case 'panel':
      body = (<><Headline text={scene.headline} y={300} theme={theme} anim={scene.anim || 'rise'} />{scene.sub ? <Panel text={scene.sub} theme={theme} /> : null}<Figure groundY={1160} scale={0.6} theme={theme} /></>);
      break;
    default:
      body = (<>{H()}<Figure groundY={1010} scale={1.05} theme={theme} /></>);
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
  const theme = themeOf(props.theme);
  const t = frame / fps;
  const cap = props.captions.find((c) => t >= c.s && t < c.e);
  const inEnd = t >= props.durationSec;
  return (
    <AbsoluteFill style={{ fontFamily, backgroundColor: theme.light ? '#F9F1DC' : '#0A1A38' }}>
      <Background theme={theme} />
      <Audio src={props.audioUrl} />
      {props.scenes.map((sc, i) => (
        <Sequence key={i} from={Math.round(sc.start * fps)} durationInFrames={Math.max(1, Math.round((sc.end - sc.start) * fps))}>
          <SceneView scene={sc} themeName={props.theme} />
        </Sequence>
      ))}
      <Sequence from={Math.round(props.durationSec * fps)}>
        <EndCard sheikh={props.sheikh} theme={theme} />
      </Sequence>
      {!inEnd && cap ? <CaptionPill text={cap.t} theme={theme} /> : null}
      {!inEnd ? <SheikhChip name={props.sheikh} theme={theme} /> : null}
      {!inEnd ? <LogoWatermark theme={theme} /> : null}
    </AbsoluteFill>
  );
};
