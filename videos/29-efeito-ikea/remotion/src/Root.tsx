import React from "react";
import { Composition } from "remotion";
import { Ikea } from "./Ikea";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Ikea" component={Ikea} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);
