import React from "react";
import { Composition } from "remotion";
import { Troca } from "./Troca";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Troca" component={Troca} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);
