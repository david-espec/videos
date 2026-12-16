import React from "react";
import { Composition } from "remotion";
import { Halo } from "./Halo";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Halo" component={Halo} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);
