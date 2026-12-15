import React from "react";
import { Composition } from "remotion";
import { PeNaPorta } from "./PeNaPorta";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="PeNaPorta" component={PeNaPorta} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);
