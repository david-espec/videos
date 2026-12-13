import React from "react";
import { Composition } from "remotion";
import { Samaritano } from "./Samaritano";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Samaritano" component={Samaritano} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);
