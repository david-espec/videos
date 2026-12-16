import React from "react";
import { Composition } from "remotion";
import { Vinho } from "./Vinho";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Vinho" component={Vinho} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);
