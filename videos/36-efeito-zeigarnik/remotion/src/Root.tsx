import React from "react";
import { Composition } from "remotion";
import { Zeig } from "./Zeig";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Zeig" component={Zeig} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);
