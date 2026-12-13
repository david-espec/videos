import React from "react";
import { Composition } from "remotion";
import { Violinista } from "./Violinista";
import tl from "./timeline.json";
export const Root: React.FC = () => (
  <Composition id="Violinista" component={Violinista} fps={30} width={1080} height={1920}
    durationInFrames={Math.ceil(44.4 * 30)} />
);
