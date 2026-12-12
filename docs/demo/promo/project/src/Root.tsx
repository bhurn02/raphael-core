import React from 'react';
import { Composition } from 'remotion';
import { Promo } from './Promo';
import { FPS, TALL, WIDE } from './timeline';

export const Root: React.FC = () => (
  <>
    <Composition id="PromoWide" component={Promo} durationInFrames={WIDE.total} fps={FPS} width={WIDE.width} height={WIDE.height} defaultProps={{ cut: WIDE }} />
    <Composition id="PromoTall" component={Promo} durationInFrames={TALL.total} fps={FPS} width={TALL.width} height={TALL.height} defaultProps={{ cut: TALL }} />
  </>
);
