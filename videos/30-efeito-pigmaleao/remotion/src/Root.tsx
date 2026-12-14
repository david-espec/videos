import React from "react";
import { Composition } from "remotion";
import { Pigmaliao } from "./Pigmaliao";
import { TOTAL } from "./kit";
export const Root: React.FC = () => (
  <Composition id="Pigmaliao" component={Pigmaliao} fps={30} width={1080} height={1920} durationInFrames={Math.ceil(TOTAL * 30)} />
);
